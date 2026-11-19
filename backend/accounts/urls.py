from django.urls import path
from . views import RegisterView,MyTokenObtainPairView,LogoutView,WhoAmIView,CookieTokenRefreshView


urlpatterns = [
    path('token/',MyTokenObtainPairView.as_view()),
    path('token/refresh/',CookieTokenRefreshView.as_view()),
    path('register/',RegisterView.as_view()),
    path('logout/',LogoutView.as_view()),
    path('whoami/',WhoAmIView.as_view()),

]
