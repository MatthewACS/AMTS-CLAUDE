package models

import (
	"time"
)

type Group struct {
	ID        uint      `gorm:"primary_key" json:"id"`
	Code      string    `gorm:"size:100;unique;not null" json:"code"`
	GroupName string    `gorm:"size:255;not null" json:"group_name"`
	Active    bool      `gorm:"default:true" json:"active"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
	SubGroups []SubGroup
}

type SubGroup struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	GroupID     uint      `gorm:"not null" json:"group_id"`
	Code        string    `gorm:"size:100;unique;not null" json:"code"`
	SubGroupName string   `gorm:"size:255;not null" json:"sub_group_name"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	Group       Group     `gorm:"foreignkey:GroupID" json:"-"`
	Categories  []Category
}

type Category struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	SubGroupID  uint      `gorm:"not null" json:"sub_group_id"`
	Code        string    `gorm:"size:100;unique;not null" json:"code"`
	CategoryName string   `gorm:"size:255;not null" json:"category_name"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	SubGroup    SubGroup  `gorm:"foreignkey:SubGroupID" json:"-"`
	Classes     []Class
}

type Class struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	CategoryID  uint      `gorm:"not null" json:"category_id"`
	Code        string    `gorm:"size:100;unique;not null" json:"code"`
	ClassName   string    `gorm:"size:255;not null" json:"class_name"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	Category    Category  `gorm:"foreignkey:CategoryID" json:"-"`
	SubClasses  []SubClass
}

type SubClass struct {
	ID          uint      `gorm:"primary_key" json:"id"`
	ClassID     uint      `gorm:"not null" json:"class_id"`
	Code        string    `gorm:"size:100;unique;not null" json:"code"`
	SubClassName string   `gorm:"size:255;not null" json:"sub_class_name"`
	Active      bool      `gorm:"default:true" json:"active"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`
	Class       Class     `gorm:"foreignkey:ClassID" json:"-"`
}
