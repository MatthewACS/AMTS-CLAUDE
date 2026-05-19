package routes

import (
	"mdms/controller"
	"mdms/middleware"

	"github.com/gin-gonic/gin"
)

func FloorRoutes(router *gin.RouterGroup) {
	floors := router.Group("/floors", middleware.JWTAuth())
	{
		floors.GET("", controller.GetFloors)
		floors.GET("/:id", controller.GetFloor)
		floors.POST("", middleware.RequireRole("admin"), controller.CreateFloor)
		floors.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateFloor)
		floors.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetFloorActive)
		floors.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteFloor)
	}
}
