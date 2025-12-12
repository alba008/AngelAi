# backend/angel/schema.py
from __future__ import annotations
from datetime import datetime
from typing import List, Optional

import strawberry
from strawberry.types import Info
from strawberry.schema.config import StrawberryConfig
from graphql import GraphQLError

from django.contrib.auth import authenticate, get_user_model
from django.db import IntegrityError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import MessageModel
from .ollama import build_prompt, generate

UserModel = get_user_model()

# ---------- helpers ----------
def unauth():
    raise GraphQLError("Authentication required", extensions={"code": "UNAUTHENTICATED"})

def bad_request(msg: str):
    raise GraphQLError(msg, extensions={"code": "BAD_USER_INPUT"})

def get_user(info: Info):
    req = info.context.get("request")
    user = getattr(req, "user", None)
    if not user or not user.is_authenticated:
        unauth()
    return user

def user_to_gql(u: UserModel) -> "User":
    return User(
        id=str(u.id),
        username=u.username,
        email=u.email,
        display_name=getattr(u, "display_name", None),
    )

# ---------- types ----------
@strawberry.type
class MessageType:
    id: strawberry.ID
    number: Optional[str]
    mirror_hour: Optional[str]
    mood: str
    content: str
    created_at: datetime  # -> createdAt

@strawberry.type
class User:
    id: strawberry.ID
    username: str
    email: str
    display_name: Optional[str] = None

@strawberry.type
class AuthPayload:
    access: str
    refresh: str
    user: User

# ---------- queries ----------
@strawberry.type
class MessagesQuery:
    @strawberry.field
    def messages(self, info: Info, limit: Optional[int] = None) -> List[MessageType]:
        user = get_user(info)
        limit = max(1, min(limit or 20, 100))
        qs = (
            MessageModel.objects
            .filter(user=user)
            .order_by("-created_at")[:limit]
        )
        return [
            MessageType(
                id=strawberry.ID(str(m.id)),
                number=m.number,
                mirror_hour=m.mirror_hour,
                mood=m.mood or "neutral",
                content=m.content,
                created_at=m.created_at,
            )
            for m in qs
        ]

@strawberry.type
class UsersQuery:
    @strawberry.field
    def me(self, info: Info) -> Optional[User]:
        req_user = info.context["request"].user
        return user_to_gql(req_user) if req_user and req_user.is_authenticated else None

# ---------- mutations ----------
@strawberry.type
class MessagesMutation:
    @strawberry.mutation
    def interpret_number_or_mirror(
        self,
        info: Info,
        number: Optional[str] = None,
        mirror_hour: Optional[str] = None,
        mood: Optional[str] = None,
    ) -> MessageType:
        user = get_user(info)

        number = (number or "").strip() or None
        mirror_hour = (mirror_hour or "").strip() or None
        mood = (mood or "neutral").strip()

        if not (number or mirror_hour):
            bad_request("Provide either a number or a mirror hour")

        sequence = mirror_hour or number
        prompt = build_prompt(sequence, mood)
        content = generate(prompt)

        m = MessageModel.objects.create(
            user=user,
            number=number,
            mirror_hour=mirror_hour,
            mood=mood,
            content=content,
        )
        return MessageType(
            id=strawberry.ID(str(m.id)),
            number=m.number,
            mirror_hour=m.mirror_hour,
            mood=m.mood,
            content=m.content,
            created_at=m.created_at,
        )

@strawberry.type
class UsersMutation:
    @strawberry.mutation
    def register_user(
        self,
        username: str,
        email: str,
        password: str,
        display_name: Optional[str] = "",
    ) -> User:
        try:
            u = UserModel.objects.create_user(username=username, email=email, password=password)
            if display_name:
                u.display_name = display_name
                u.save(update_fields=["display_name"])
            return user_to_gql(u)
        except IntegrityError:
            raise GraphQLError("Username or email already exists", extensions={"code": "CONFLICT"})

    @strawberry.mutation
    def login(self, username: str, password: str) -> AuthPayload:
        user = authenticate(username=username, password=password)
        if not user:
            try:
                ref = UserModel.objects.get(email=username)
                user = authenticate(username=ref.username, password=password)
            except UserModel.DoesNotExist:
                pass
        if not user:
            raise GraphQLError("Invalid credentials", extensions={"code": "UNAUTHENTICATED"})
        refresh = RefreshToken.for_user(user)
        return AuthPayload(access=str(refresh.access_token), refresh=str(refresh), user=user_to_gql(user))

    @strawberry.mutation
    def refresh_token(self, refresh: str) -> AuthPayload:
        try:
            r = RefreshToken(refresh)
            user = UserModel.objects.get(id=r["user_id"])
            new_refresh = RefreshToken.for_user(user)
            return AuthPayload(
                access=str(new_refresh.access_token),
                refresh=str(new_refresh),
                user=user_to_gql(user),
            )
        except Exception:
            raise GraphQLError("Invalid refresh token", extensions={"code": "UNAUTHENTICATED"})

# ---------- root ----------
@strawberry.type
class Query(MessagesQuery, UsersQuery): ...
@strawberry.type
class Mutation(MessagesMutation, UsersMutation): ...

schema = strawberry.Schema(query=Query, mutation=Mutation, config=StrawberryConfig(auto_camel_case=True))
