package routes

import (
	"mdms/controller"
	"mdms/middleware"

	"github.com/gin-gonic/gin"
)

func RoomRoutes(router *gin.RouterGroup) {
	rooms := router.Group("/rooms", middleware.JWTAuth())
	{
		rooms.GET("", controller.GetRooms)
		rooms.GET("/:id", controller.GetRoom)
		rooms.POST("", middleware.RequireRole("admin"), controller.CreateRoom)
		rooms.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateRoom)
		rooms.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetRoomActive)
		rooms.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteRoom)
	}
}
