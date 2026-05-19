package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateSubClass(subClass *models.SubClass) error {
	return repository.CreateSubClass(subClass)
}

func GetSubClassByID(id uint) (*models.SubClass, error) {
	return repository.FindSubClassByID(id)
}

func GetAllSubClasses(page, limit int, search string, active *bool, classID *uint, sort, order string) ([]models.SubClass, int, error) {
	return repository.GetAllSubClasses(page, limit, search, active, classID, sort, order)
}

func UpdateSubClass(subClass *models.SubClass) error {
	return repository.UpdateSubClass(subClass)
}

func DeleteSubClass(id uint) error {
	return repository.DeleteSubClass(id)
}

func SetSubClassActive(id uint, active bool) error {
	return repository.SetSubClassActive(id, active)
}
