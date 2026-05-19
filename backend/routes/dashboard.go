package routes

import (
	"mdms/controller"
	"mdms/middleware"

	"github.com/gin-gonic/gin"
)

func DashboardRoutes(router *gin.RouterGroup) {
	dashboard := router.Group("/dashboard", middleware.JWTAuth())
	{
		dashboard.GET("/stats", controller.GetDashboardStats)
	}
}
