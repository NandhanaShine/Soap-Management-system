from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from database import engine, Base, SessionLocal
import models, schemas, auth
from auth import get_current_user
from datetime import timedelta
from fastapi.middleware.cors import CORSMiddleware
from schemas import StockUpdate

app = FastAPI(title="Soap Management System - Company X")

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create DB tables
Base.metadata.create_all(bind=engine)

# Dependency to get DB
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/")
def root():
    return {"message": "Welcome to Soap Management System for Company X 🚿"}

# Signup
@app.post("/signup")
def signup(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_pw = auth.hash_password(user.password)
    new_user = models.User(name=user.name, email=user.email, password=hashed_pw)
    db.add(new_user)
    db.commit()
    return {"message": "User created successfully"}

# Login
@app.post("/login")
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not auth.verify_password(user.password, db_user.password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": db_user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

# -------------------------
# Inventory
# -------------------------
@app.get("/inventory")
def get_inventory(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    inventory = db.query(models.Inventory).first()
    if not inventory:
        inventory = models.Inventory(quantity_in_stock=0)
        db.add(inventory)
        db.commit()
        db.refresh(inventory)
    return inventory

@app.post("/inventory/add")
def add_stock(stock: StockUpdate, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    amount = stock.amount
    inventory = db.query(models.Inventory).first()
    if not inventory:
        inventory = models.Inventory(quantity_in_stock=0)
        db.add(inventory)
    inventory.quantity_in_stock += amount
    db.commit()
    db.refresh(inventory)
    return {"message": f"Added {amount} soaps to stock.", "stock": inventory.quantity_in_stock}

@app.post("/inventory/reduce")
def reduce_stock(stock: StockUpdate, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    amount = stock.amount
    inventory = db.query(models.Inventory).first()
    if not inventory or inventory.quantity_in_stock < amount:
        raise HTTPException(status_code=400, detail="Not enough stock")
    inventory.quantity_in_stock -= amount
    db.commit()
    db.refresh(inventory)
    return {"message": f"Reduced {amount} soaps from stock.", "stock": inventory.quantity_in_stock}

# -------------------------
# Suppliers
# -------------------------
@app.post("/suppliers")
def add_supplier(supplier: schemas.SupplierCreate, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    new_supplier = models.Supplier(**supplier.dict())
    db.add(new_supplier)
    db.commit()
    db.refresh(new_supplier)
    return new_supplier

@app.get("/suppliers")
def get_suppliers(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    return db.query(models.Supplier).all()

# -------------------------
# Purchases
# -------------------------
@app.post("/purchases")
def add_purchase(purchase: schemas.PurchaseCreate, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    supplier = db.query(models.Supplier).filter(models.Supplier.id == purchase.supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
    new_purchase = models.Purchase(supplier_id=purchase.supplier_id, amount=purchase.amount)
    db.add(new_purchase)
    db.commit()
    db.refresh(new_purchase)
    return {"message": "Purchase recorded successfully", "purchase_id": new_purchase.id}

@app.get("/purchases")
def get_purchases(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    return db.query(models.Purchase).all()

# -------------------------
# Orders
# -------------------------
@app.post("/orders")
def add_order(order: schemas.OrderCreate, db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    inventory = db.query(models.Inventory).first()
    if not inventory or inventory.quantity_in_stock < order.quantity:
        raise HTTPException(status_code=400, detail="Not enough stock")
    total = order.quantity * order.price_per_bar
    new_order = models.Order(
        customer_name=order.customer_name,
        quantity=order.quantity,
        price_per_bar=order.price_per_bar,
        total_amount=total
    )
    inventory.quantity_in_stock -= order.quantity
    db.add(new_order)
    db.commit()
    db.refresh(new_order)
    return {"message": "Order placed successfully", "order_id": new_order.id, "total": total}

@app.get("/orders")
def get_orders(db: Session = Depends(get_db), current_user: str = Depends(get_current_user)):
    return db.query(models.Order).all()


