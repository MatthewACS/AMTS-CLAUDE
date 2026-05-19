package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateCategory(category *models.Category) error {
	return repository.CreateCategory(category)
}

func GetCategoryByID(id uint) (*models.Category, error) {
	return repository.FindCategoryByID(id)
}

func GetAllCategories(page, limit int, search string, active *bool, groupID *uint, subGroupID *uint, sort, order string) ([]models.Category, int, error) {
	return repository.GetAllCategories(page, limit, search, active, groupID, subGroupID, sort, order)
}

func UpdateCategory(category *models.Category) error {
	return repository.UpdateCategory(category)
}

func DeleteCategory(id uint) error {
	return repository.DeleteCategory(id)
}

func SetCategoryActive(id uint, active bool) error {
	return repository.SetCategoryActive(id, active)
}
