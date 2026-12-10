
USE NewECommerceDB;
GO

-- 1. Orders table
CREATE TABLE dbo.Orders
(
    OrderId INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    OrderDate DATETIME2 NOT NULL
        CONSTRAINT DF_Orders_OrderDate DEFAULT SYSUTCDATETIME(),
    TotalAmount DECIMAL(10,2) NOT NULL,
    OrderStatus NVARCHAR(30) NOT NULL
        CONSTRAINT DF_Orders_OrderStatus DEFAULT 'PendingPayment',
    DeliveryAddress NVARCHAR(500) NOT NULL,

    CONSTRAINT FK_Orders_Users
        FOREIGN KEY (UserId)
        REFERENCES dbo.Users(UserId),

    CONSTRAINT CK_Orders_TotalAmount
        CHECK (TotalAmount >= 0)
);
GO

-- 2. OrderItems table
CREATE TABLE dbo.OrderItems
(
    OrderItemId INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL,
    ProductId INT NOT NULL,
    Quantity INT NOT NULL,
    UnitPrice DECIMAL(10,2) NOT NULL,

    CONSTRAINT FK_OrderItems_Orders
        FOREIGN KEY (OrderId)
        REFERENCES dbo.Orders(OrderId)
        ON DELETE CASCADE,

    CONSTRAINT FK_OrderItems_Products
        FOREIGN KEY (ProductId)
        REFERENCES dbo.Products(ProductId),

    CONSTRAINT CK_OrderItems_Quantity
        CHECK (Quantity > 0),

    CONSTRAINT CK_OrderItems_UnitPrice
        CHECK (UnitPrice >= 0)
);
GO

-- 3. Payments table
CREATE TABLE dbo.Payments
(
    PaymentId INT IDENTITY(1,1) PRIMARY KEY,
    OrderId INT NOT NULL,
    PaymentMethod NVARCHAR(30) NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    PaymentStatus NVARCHAR(30) NOT NULL
        CONSTRAINT DF_Payments_Status DEFAULT 'Pending',

    CONSTRAINT FK_Payments_Orders
        FOREIGN KEY (OrderId)
        REFERENCES dbo.Orders(OrderId),

    CONSTRAINT UQ_Payments_OrderId UNIQUE (OrderId),

    CONSTRAINT CK_Payments_Amount
        CHECK (Amount >= 0)
);
GO

--Verify the database
SELECT TABLE_NAME
FROM INFORMATION_SCHEMA.TABLES
WHERE TABLE_NAME IN ('Orders', 'OrderItems', 'Payments');

--Verify transaction results in SQL Server

SELECT * FROM dbo.Orders;

SELECT * FROM dbo.OrderItems;

SELECT * FROM dbo.Payments;

SELECT ProductId, ProductName, Stock
FROM dbo.Products;

SELECT *
FROM dbo.CartItems;