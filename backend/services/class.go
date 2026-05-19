package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateClass(class *models.Class) error {
	return repository.CreateClass(class)
}

func GetClassByID(id uint) (*models.Class, error) {
	return repository.FindClassByID(id)
}

func GetAllClasses(page, limit int, search string, active *bool, categoryID *uint, sort, order string) ([]models.Class, int, error) {
	return repository.GetAllClasses(page, limit, search, active, categoryID, sort, order)
}

func UpdateClass(class *models.Class) error {
	return repository.UpdateClass(class)
}

func DeleteClass(id uint) error {
	return repository.DeleteClass(id)
}

func SetClassActive(id uint, active bool) error {
	return repository.SetClassActive(id, active)
}
