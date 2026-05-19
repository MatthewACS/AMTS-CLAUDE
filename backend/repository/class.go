package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateClass(class *models.Class) error {
	return config.DB.Create(class).Error
}

func FindClassByID(id uint) (*models.Class, error) {
	var class models.Class
	err := config.DB.First(&class, id).Error
	if err != nil {
		return nil, err
	}
	return &class, nil
}

func GetAllClasses(page, limit int, search string, active *bool, categoryID *uint, sort, order string) ([]models.Class, int, error) {
	var classes []models.Class
	var totalCount int

	query := config.DB.Model(&models.Class{})

	if search != "" {
		query = query.Where("code LIKE ? OR class_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	if categoryID != nil {
		query = query.Where("category_id = ?", *categoryID)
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
			"class_name":        "class_name",
			"category_id":       "category_id",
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&classes).Error

	return classes, totalCount, err
}

func UpdateClass(class *models.Class) error {
	return config.DB.Save(class).Error
}

func DeleteClass(id uint) error {
	return config.DB.Delete(&models.Class{}, id).Error
}

func SetClassActive(id uint, active bool) error {
	var class models.Class
	err := config.DB.First(&class, id).Error
	if err != nil {
		return err
	}
	class.Active = active
	return config.DB.Save(&class).Error
}
