package routes

import (
	"mdms/controller"
	"mdms/middleware"

	"github.com/gin-gonic/gin"
)

func AreaRoutes(router *gin.RouterGroup) {
	areas := router.Group("/areas", middleware.JWTAuth())
	{
		areas.GET("", controller.GetAreas)
		areas.GET("/:id", controller.GetArea)
		areas.POST("", middleware.RequireRole("admin"), controller.CreateArea)
		areas.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateArea)
		areas.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetAreaActive)
		areas.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteArea)
	}
}
