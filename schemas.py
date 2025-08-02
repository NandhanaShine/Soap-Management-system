from pydantic import BaseModel
from datetime import date, datetime

# User Schemas
class UserCreate(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str

    class Config:
        from_attributes = True

# Inventory
class InventoryResponse(BaseModel):
    id: int
    quantity_in_stock: int
    last_updated: datetime

    class Config:
        from_attributes = True

# Supplier & Purchases
class SupplierCreate(BaseModel):
    name: str
    contact: str
    address: str

class PurchaseCreate(BaseModel):
    supplier_id: int
    amount: int

# Orders
class OrderCreate(BaseModel):
    customer_name: str
    quantity: int
    price_per_bar: float

class StockUpdate(BaseModel):
    amount: int
