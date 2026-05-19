package routes

import (
	"mdms/controller"
	"mdms/middleware"

	"github.com/gin-gonic/gin"
)

func VendorRoutes(router *gin.RouterGroup) {
	vendors := router.Group("/vendors", middleware.JWTAuth())
	{
		vendors.GET("", controller.GetVendors)
		vendors.GET("/:id", controller.GetVendor)
		vendors.POST("", middleware.RequireRole("admin"), controller.CreateVendor)
		vendors.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateVendor)
		vendors.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetVendorActive)
		vendors.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteVendor)
	}
}
