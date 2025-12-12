from django.contrib import admin
from django.urls import path, include
from django.views.decorators.csrf import csrf_exempt
from angel.schema import schema
from .graphql_view import AuthGraphQLView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/users/", include("users.urls")),
    path("graphql/", csrf_exempt(AuthGraphQLView.as_view(schema=schema, graphiql=True))),
]
