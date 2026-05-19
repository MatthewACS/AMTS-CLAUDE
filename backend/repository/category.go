package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateCategory(category *models.Category) error {
	return config.DB.Create(category).Error
}

func FindCategoryByID(id uint) (*models.Category, error) {
	var category models.Category
	err := config.DB.First(&category, id).Error
	if err != nil {
		return nil, err
	}
	return &category, nil
}

func GetAllCategories(page, limit int, search string, active *bool, groupID *uint, subGroupID *uint, sort, order string) ([]models.Category, int, error) {
	var categories []models.Category
	var totalCount int

	query := config.DB.Model(&models.Category{})

	if search != "" {
		query = query.Where("code LIKE ? OR category_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	if subGroupID != nil {
		query = query.Where("sub_group_id = ?", *subGroupID)
	} else if groupID != nil {
		// If groupID is provided but subGroupID is not, find all categories in the group
		var subGroups []models.SubGroup
		if err := config.DB.Where("group_id = ?", groupID).Find(&subGroups).Error; err == nil {
			var subGroupIDs []uint
			for _, sg := range subGroups {
				subGroupIDs = append(subGroupIDs, sg.ID)
			}
			if len(subGroupIDs) > 0 {
				query = query.Where("sub_group_id IN (?)", subGroupIDs)
			} else {
				// No sub groups found, return empty
				return []models.Category{}, 0, nil
			}
		}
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
			"category_name":     "category_name",
			"sub_group_id":      "sub_group_id",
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&categories).Error

	return categories, totalCount, err
}

func UpdateCategory(category *models.Category) error {
	return config.DB.Save(category).Error
}

func DeleteCategory(id uint) error {
	return config.DB.Delete(&models.Category{}, id).Error
}

func SetCategoryActive(id uint, active bool) error {
	var category models.Category
	err := config.DB.First(&category, id).Error
	if err != nil {
		return err
	}
	category.Active = active
	return config.DB.Save(&category).Error
}
