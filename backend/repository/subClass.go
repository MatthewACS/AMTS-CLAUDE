package repository

import (
	"mdms/config"
	"mdms/models"
)

func CreateSubClass(subClass *models.SubClass) error {
	return config.DB.Create(subClass).Error
}

func FindSubClassByID(id uint) (*models.SubClass, error) {
	var subClass models.SubClass
	err := config.DB.First(&subClass, id).Error
	if err != nil {
		return nil, err
	}
	return &subClass, nil
}

func GetAllSubClasses(page, limit int, search string, active *bool, classID *uint, sort, order string) ([]models.SubClass, int, error) {
	var subClasses []models.SubClass
	var totalCount int

	query := config.DB.Model(&models.SubClass{})

	if search != "" {
		query = query.Where("code LIKE ? OR sub_class_name LIKE ?", "%"+search+"%", "%"+search+"%")
	}

	if active != nil {
		query = query.Where("active = ?", *active)
	}

	if classID != nil {
		query = query.Where("class_id = ?", *classID)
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
			"sub_class_name":    "sub_class_name",
			"class_id":          "class_id",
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

	err = query.Offset(offset).Limit(limit).Order(orderClause).Find(&subClasses).Error

	return subClasses, totalCount, err
}

func UpdateSubClass(subClass *models.SubClass) error {
	return config.DB.Save(subClass).Error
}

func DeleteSubClass(id uint) error {
	return config.DB.Delete(&models.SubClass{}, id).Error
}

func SetSubClassActive(id uint, active bool) error {
	var subClass models.SubClass
	err := config.DB.First(&subClass, id).Error
	if err != nil {
		return err
	}
	subClass.Active = active
	return config.DB.Save(&subClass).Error
}
