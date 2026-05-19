package services

import (
	"mdms/models"
	"mdms/repository"
)

func CreateRoom(room *models.Room) error {
	return repository.CreateRoom(room)
}

func GetRoomByID(id uint) (*models.Room, error) {
	return repository.FindRoomByID(id)
}

func GetAllRooms(page, limit int, search string, active *bool, floorID *uint, sort, order string) ([]models.Room, int, error) {
	return repository.GetAllRooms(page, limit, search, active, floorID, sort, order)
}

func UpdateRoom(room *models.Room) error {
	return repository.UpdateRoom(room)
}

func DeleteRoom(id uint) error {
	return repository.DeleteRoom(id)
}

func SetRoomActive(id uint, active bool) error {
	return repository.SetRoomActive(id, active)
}
