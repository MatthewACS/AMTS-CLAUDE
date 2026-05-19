package routes

import (
	"mdms/controller"
	"mdms/middleware"

	"github.com/gin-gonic/gin"
)

func BuildingRoutes(router *gin.RouterGroup) {
	buildings := router.Group("/buildings", middleware.JWTAuth())
	{
		buildings.GET("", controller.GetBuildings)
		buildings.GET("/:id", controller.GetBuilding)
		buildings.POST("", middleware.RequireRole("admin"), controller.CreateBuilding)
		buildings.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateBuilding)
		buildings.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetBuildingActive)
		buildings.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteBuilding)
	}
}
