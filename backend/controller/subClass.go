package controller

import (
	"mdms/config"
	"mdms/models"
	"mdms/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetSubClasses(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	activeStr := c.Query("active")
	classIDStr := c.Query("class_id")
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

	var classID *uint
	if classIDStr != "" {
		val, err := strconv.ParseUint(classIDStr, 10, 32)
		if err == nil {
			id := uint(val)
			classID = &id
		}
	}

	subClasses, totalCount, err := services.GetAllSubClasses(page, limit, search, active, classID, sort, order)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": subClasses,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": totalCount,
			"pages": (totalCount + limit - 1) / limit,
		},
	})
}

func GetSubClass(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	subClass, err := services.GetSubClassByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Sub Class not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": subClass,
	})
}

func CreateSubClass(c *gin.Context) {
	var subClassData struct {
		Code        string `json:"code" binding:"required"`
		SubClassName string `json:"sub_class_name" binding:"required"`
		ClassID     uint   `json:"class_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&subClassData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	// Check for duplicate code
	var existingSubClass models.SubClass
	if err := config.DB.Where("code = ?", subClassData.Code).First(&existingSubClass).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Sub Class code already exists",
		})
		return
	}

	subClass := &models.SubClass{
		Code:        subClassData.Code,
		SubClassName: subClassData.SubClassName,
		ClassID:     subClassData.ClassID,
		Active:      true,
	}

	if err := services.CreateSubClass(subClass); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Sub Class created successfully",
		"data":    subClass,
	})
}

func UpdateSubClass(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var subClassData struct {
		Code        string `json:"code" binding:"required"`
		SubClassName string `json:"sub_class_name" binding:"required"`
		ClassID     uint   `json:"class_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&subClassData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	subClass, err := services.GetSubClassByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Sub Class not found",
		})
		return
	}

	subClass.Code = subClassData.Code
	subClass.SubClassName = subClassData.SubClassName
	subClass.ClassID = subClassData.ClassID

	if err := services.UpdateSubClass(subClass); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Sub Class updated successfully",
		"data":    subClass,
	})
}

func SetSubClassActive(c *gin.Context) {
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

	if err := services.SetSubClassActive(uint(id), active); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Sub Class status updated successfully",
	})
}

func DeleteSubClass(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	if err := services.DeleteSubClass(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Sub Class deleted successfully",
	})
}
