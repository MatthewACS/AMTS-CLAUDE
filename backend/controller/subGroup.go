package controller

import (
	"mdms/config"
	"mdms/models"
	"mdms/services"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

func GetSubGroups(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "10"))
	search := c.Query("search")
	activeStr := c.Query("active")
	groupIDStr := c.Query("group_id")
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

	var groupID *uint
	if groupIDStr != "" {
		val, err := strconv.ParseUint(groupIDStr, 10, 32)
		if err == nil {
			id := uint(val)
			groupID = &id
		}
	}

	subGroups, totalCount, err := services.GetAllSubGroups(page, limit, search, active, groupID, sort, order)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": subGroups,
		"pagination": gin.H{
			"page":  page,
			"limit": limit,
			"total": totalCount,
			"pages": (totalCount + limit - 1) / limit,
		},
	})
}

func GetSubGroup(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	subGroup, err := services.GetSubGroupByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Sub Group not found",
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"data": subGroup,
	})
}

func CreateSubGroup(c *gin.Context) {
	var subGroupData struct {
		Code        string `json:"code" binding:"required"`
		SubGroupName string `json:"sub_group_name" binding:"required"`
		GroupID     uint   `json:"group_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&subGroupData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	// Check for duplicate code
	var existingSubGroup models.SubGroup
	if err := config.DB.Where("code = ?", subGroupData.Code).First(&existingSubGroup).Error; err == nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Sub Group code already exists",
		})
		return
	}

	subGroup := &models.SubGroup{
		Code:        subGroupData.Code,
		SubGroupName: subGroupData.SubGroupName,
		GroupID:     subGroupData.GroupID,
		Active:      true,
	}

	if err := services.CreateSubGroup(subGroup); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, gin.H{
		"message": "Sub Group created successfully",
		"data":    subGroup,
	})
}

func UpdateSubGroup(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	var subGroupData struct {
		Code        string `json:"code" binding:"required"`
		SubGroupName string `json:"sub_group_name" binding:"required"`
		GroupID     uint   `json:"group_id" binding:"required"`
	}

	if err := c.ShouldBindJSON(&subGroupData); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": err.Error(),
		})
		return
	}

	subGroup, err := services.GetSubGroupByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{
			"error": "Sub Group not found",
		})
		return
	}

	subGroup.Code = subGroupData.Code
	subGroup.SubGroupName = subGroupData.SubGroupName
	subGroup.GroupID = subGroupData.GroupID

	if err := services.UpdateSubGroup(subGroup); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Sub Group updated successfully",
		"data":    subGroup,
	})
}

func SetSubGroupActive(c *gin.Context) {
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

	if err := services.SetSubGroupActive(uint(id), active); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Sub Group status updated successfully",
	})
}

func DeleteSubGroup(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{
			"error": "Invalid ID",
		})
		return
	}

	if err := services.DeleteSubGroup(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{
			"error": err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message": "Sub Group deleted successfully",
	})
}
