package controller

import (
	"mdms/config"
	"mdms/models"
	"mdms/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetClasses(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	activeStr := c.Query("active")
	categoryIDStr := c.Query("category_id")
	sort := c.Query("sort")
	order := c.Query("order")

	var active *bool
	if activeStr != "" {
		val, err := strconv.ParseBool(activeStr)
		if err == nil {
			active = new(bool)
			*active = val
		}
	}

	var categoryID *uint
	if categoryIDStr != "" {
		val, err := strconv.ParseUint(categoryIDStr, 10, 32)
		if err == nil {
			id := uint(val)
			categoryID = &id
		}
	}

	classes, totalCount, err := services.GetAllClasses(page, limit, search, active, categoryID, sort, order)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": classes,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": totalCount,
			"pages": (totalCount + limit - 1) / limit,
		},
	})
}

func GetClass(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	class, err := services.GetClassByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Class not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": class,
	})
}

func CreateClass(c *gin.Context) {
	var classData struct {
		Code        string `json:"code" binding:"required"`
		ClassName   string `json:"class_name" binding:"required"`
		CategoryID  uint   `json:"category_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&classData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	// Check for duplicate code
	var existingClass models.Class
	if err := config.DB.Where("code = ?", classData.Code).First(&existingClass).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Class code already exists",
		})
		return
	}

	class := &models.Class{
		Code:        classData.Code,
		ClassName:   classData.ClassName,
		CategoryID:  classData.CategoryID,
		Active:      true,
	}

	if err := services.CreateClass(class); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Class created successfully",
		"data":    class,
	})
}

func UpdateClass(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var classData struct {
		Code        string `json:"code" binding:"required"`
		ClassName   string `json:"class_name" binding:"required"`
		CategoryID  uint   `json:"category_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&classData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	class, err := services.GetClassByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Class not found",
		})
		return
	}

	class.Code = classData.Code
	class.ClassName = classData.ClassName
	class.CategoryID = classData.CategoryID

	if err := services.UpdateClass(class); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Class updated successfully",
		"data":    class,
	})
}

func SetClassActive(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var activeData map[string]bool
	if err := c.ShouldBindJSON(&activeData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	active, ok := activeData["active"]
	if !ok {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Active field is required",
		})
		return
	}

	if err := services.SetClassActive(uint(id), active); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Class status updated successfully",
	})
}

func DeleteClass(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	if err := services.DeleteClass(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Class deleted successfully",
	})
}
