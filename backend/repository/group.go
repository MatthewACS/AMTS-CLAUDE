package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateGroup(group *models.Group) error {
	return config.DB.Create(group).Error
}

func FindGroupByID(id uint) (*models.Group, error) {
	var group models.Group
	err := config.DB.First(&group, id).Error
	if err != nil {
		return nil, err
	}
	return &group, nil
}

func GetAllGroups(page, limit int, search string, active *bool, sort, order string) ([]models.Group, int, error) {
	var groups []models.Group
	var totalCount int

	query := config.DB.Model(&models.Group{})

	if search != "" {
		query = query.Where("code LIKE ? OR group_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	err := query.Count(&totalCount).Error
	if err != nil {
		return nil, 0, err
	}

	offset := (page - 1) * limit

	// Sorting
	orderClause := "created_at DESC"
	if sort != "" {
		// Map frontend column names to database column names
		columnMap := map[string]string{
			"code":        "code",
			"group_name":   "group_name",
			"active":      "active",
			"created_at":  "created_at",
			"updated_at":  "updated_at",
		}

		dbColumn, ok := columnMap[sort]
		if ok {
			if order == "asc" || order == "desc" {
				orderClause = dbColumn + " " + order
			} else {
				orderClause = dbColumn + " DESC"
			}
		}
	}

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&groups).Error

	return groups, totalCount, err
}

func UpdateGroup(group *models.Group) error {
	return config.DB.Save(group).Error
}

func DeleteGroup(id uint) error {
	return config.DB.Delete(&models.Group{}, id).Error
}

func SetGroupActive(id uint, active bool) error {
	var group models.Group
	err := config.DB.First(&group, id).Error
	if err != nil {
		return err
	}
	group.Active = active
	return config.DB.Save(&group).Error
}
