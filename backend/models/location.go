package models

import (
	"time"
)

type Area struct {
	ID        uint      `gorm:"primary_key" json:"id"`
	Code      string    `gorm:"size:100;unique;not null" json:"code"`
	AreaName  string    `gorm:"size:255;not null" json:"area_name"`
	Active    bool      `gorm:"default:true" json:"active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	Buildings []Building
}

type Building struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	AreaID      uint      `gorm:"not null" json:"area_id"`
	Code        string    `gorm:"size:100;unique;not null" json:"code"`
	BuildingName string   `gorm:"size:255;not null" json:"building_name"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	Area        Area      `gorm:"foreignkey:AreaID" json:"-"`
	Floors      []Floor
}

type Floor struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	BuildingID  uint      `gorm:"not null" json:"building_id"`
	Code        string    `gorm:"size:100;unique;not null" json:"code"`
	FloorName   string    `gorm:"size:255;not null" json:"floor_name"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	Building    Building  `gorm:"foreignkey:BuildingID" json:"-"`
	Rooms       []Room
}

type Room struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	FloorID     uint      `gorm:"not null" json:"floor_id"`
	Code        string    `gorm:"size:100;unique;not null" json:"code"`
	RoomName    string    `gorm:"size:255;not null" json:"room_name"`
	Capacity    int       `json:"capacity"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	Floor       Floor     `gorm:"foreignkey:FloorID" json:"-"`
}
