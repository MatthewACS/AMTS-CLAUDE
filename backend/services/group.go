package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateGroup(group *models.Group) error {
	return repository.CreateGroup(group)
}

func GetGroupByID(id uint) (*models.Group, error) {
	return repository.FindGroupByID(id)
}

func GetAllGroups(page, limit int, search string, active *bool, sort, order string) ([]models.Group, int, error) {
	return repository.GetAllGroups(page, limit, search, active, sort, order)
}

func UpdateGroup(group *models.Group) error {
	return repository.UpdateGroup(group)
}

func DeleteGroup(id uint) error {
	return repository.DeleteGroup(id)
}

func SetGroupActive(id uint, active bool) error {
	return repository.SetGroupActive(id, active)
}
