package routes

import (
	"mdms/controller"
	"mdms/middleware"

	"github.com/gin-gonic/gin"
)

func GroupRoutes(router *gin.RouterGroup) {
	groups := router.Group("/groups", middleware.JWTAuth())
	{
		groups.GET("", controller.GetGroups)
		groups.GET("/:id", controller.GetGroup)
		groups.POST("", middleware.RequireRole("admin"), controller.CreateGroup)
		groups.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateGroup)
		groups.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetGroupActive)
		groups.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteGroup)
	}
}

func SubGroupRoutes(router *gin.RouterGroup) {
	subGroups := router.Group("/sub-groups", middleware.JWTAuth())
	{
		subGroups.GET("", controller.GetSubGroups)
		subGroups.GET("/:id", controller.GetSubGroup)
		subGroups.POST("", middleware.RequireRole("admin"), controller.CreateSubGroup)
		subGroups.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateSubGroup)
		subGroups.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetSubGroupActive)
		subGroups.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteSubGroup)
	}
}

func CategoryRoutes(router *gin.RouterGroup) {
	categories := router.Group("/categories", middleware.JWTAuth())
	{
		categories.GET("", controller.GetCategories)
		categories.GET("/:id", controller.GetCategory)
		categories.POST("", middleware.RequireRole("admin"), controller.CreateCategory)
		categories.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateCategory)
		categories.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetCategoryActive)
		categories.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteCategory)
	}
}

func ClassRoutes(router *gin.RouterGroup) {
	classes := router.Group("/classes", middleware.JWTAuth())
	{
		classes.GET("", controller.GetClasses)
		classes.GET("/:id", controller.GetClass)
		classes.POST("", middleware.RequireRole("admin"), controller.CreateClass)
		classes.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateClass)
		classes.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetClassActive)
		classes.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteClass)
	}
}

func SubClassRoutes(router *gin.RouterGroup) {
	subClasses := router.Group("/sub-classes", middleware.JWTAuth())
	{
		subClasses.GET("", controller.GetSubClasses)
		subClasses.GET("/:id", controller.GetSubClass)
		subClasses.POST("", middleware.RequireRole("admin"), controller.CreateSubClass)
		subClasses.PUT("/:id", middleware.RequireRole("admin"), controller.UpdateSubClass)
		subClasses.PATCH("/:id/active", middleware.RequireRole("admin"), controller.SetSubClassActive)
		subClasses.DELETE("/:id", middleware.RequireRole("admin"), controller.DeleteSubClass)
	}
}
