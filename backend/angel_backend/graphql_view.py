# backend/angel_backend/graphql_view.py
from strawberry.django.views import GraphQLView
from rest_framework_simplejwt.authentication import JWTAuthentication

class AuthGraphQLView(GraphQLView):
    def get_context(self, request, response):
        # Pull JWT from "Authorization: Bearer <token>" and attach user
        auth = request.META.get("HTTP_AUTHORIZATION", "")
        if auth.startswith("Bearer "):
            raw = auth.split(" ", 1)[1].strip()
            try:
                jwt = JWTAuthentication()
                token = jwt.get_validated_token(raw)
                user = jwt.get_user(token)
                request.user = user  # <-- critical
            except Exception:
                # ignore: unauthenticated is allowed for public operations
                pass
        return {"request": request}
