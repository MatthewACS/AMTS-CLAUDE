package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateSubGroup(subGroup *models.SubGroup) error {
	return config.DB.Create(subGroup).Error
}

func FindSubGroupByID(id uint) (*models.SubGroup, error) {
	var subGroup models.SubGroup
	err := config.DB.First(&subGroup, id).Error
	if err != nil {
		return nil, err
	}
	return &subGroup, nil
}

func GetAllSubGroups(page, limit int, search string, active *bool, groupID *uint, sort, order string) ([]models.SubGroup, int, error) {
	var subGroups []models.SubGroup
	var totalCount int

	query := config.DB.Model(&models.SubGroup{})

	if search != "" {
		query = query.Where("code LIKE ? OR sub_group_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	if groupID != nil {
		query = query.Where("group_id = ?", *groupID)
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
			"code":              "code",
			"sub_group_name":    "sub_group_name",
			"group_id":          "group_id",
			"active":            "active",
			"created_at":        "created_at",
			"updated_at":        "updated_at",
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&subGroups).Error

	return subGroups, totalCount, err
}

func UpdateSubGroup(subGroup *models.SubGroup) error {
	return config.DB.Save(subGroup).Error
}

func DeleteSubGroup(id uint) error {
	return config.DB.Delete(&models.SubGroup{}, id).Error
}

func SetSubGroupActive(id uint, active bool) error {
	var subGroup models.SubGroup
	err := config.DB.First(&subGroup, id).Error
	if err != nil {
		return err
	}
	subGroup.Active = active
	return config.DB.Save(&subGroup).Error
}
