import express from "express";
//const mysql2=require("mysql2/promise");
import mysql2 from  "mysql2/promise";
const app=express();
const port=3000;

import 'dotenv/config';

//create connction to database
let db;
async function intailzeDataBase() {
    try
    {
    const connection=await mysql2.createConnection({
        host:"localhost",
        port:3306,
        user:"root",
        password:"Zeinbzms@123"
    }
    );
    await connection.query(`CREATE DATABASE IF NOT EXISTS retailStore`);
    await connection.end();
    

 db=await mysql2.createConnection({
        host:"localhost",
        port:3306,
        user:"root",
        password:"Zeinbzms@123",
        database:"retailStore",
        connectionLimit:10,
        waitForConnections:true,
        queueLimit:0
    });
   const[result,fields]= await db.query(`SELECT 1+1 AS RESULT `);
   console.log({result,fields});
  console.log("Database connect successfully");
/*create Suppliers table*/
await db.query(` CREATE TABLE IF NOT EXISTS SUPPLIERS (
SupplierID INT PRIMARY KEY AUTO_INCREMENT,
SupplierName VARCHAR(100),
ContactNumber VARCHAR(100)
)`);

/*create Products table*/
await db.query(`CREATE TABLE IF NOT EXISTS PRODUCTS(
ProductID INT PRIMARY KEY AUTO_INCREMENT,
ProductName VARCHAR(100),
Price  DECIMAL(10,2),
StockQuantity INT ,
FOREIGN KEY(SupplierID) REFERENCES SUPPLIERS(SupplierID) ON UPDATE CASCADE ON DELETE CASCADE)`);
  

/*create Sales table*/
await db.query(`CREATE TABLE IF NOT EXISTS SALES (
SaleID INT PRIMARY KEY AUTO_INCREMENT,
QuantitySold INT,
SaleDate DATE,
ProductID INT,
FOREIGN KEY(ProductID) REFERENCES PRODUCTS(ProductID) ON UPDATE CASCADE ON DELETE CASCADE)`);


/*****************add initialzation script for adding some data:(6)*********************************/
/**************************Add a supplier with the name 'FreshFoods' and contact number '01001234567'*** */
await db.query(`
    INSERT INTO SUPPLIERS (SupplierName, ContactNumber)
    SELECT 'FreshFoods', '01001234567'
    WHERE NOT EXISTS (
        SELECT 1
        FROM SUPPLIERS
        WHERE SupplierName = 'FreshFoods'
    )
`);
////////////////////////////////////////////////////////////////////////

/******************************Insert the following three products******* */
await db.query(`INSERT INTO PRODUCTS (ProductName, Price, StockQuantity, SupplierID) SELECT 'Milk',15.00,50,6 WHERE NOT EXISTS ( SELECT 1 FROM PRODUCTS WHERE ProductName = 'Milk' )`);
await db.query(`INSERT INTO PRODUCTS (ProductName, Price, StockQuantity, SupplierID) SELECT 'Bread',10.00,30,6 WHERE NOT EXISTS ( SELECT 1 FROM PRODUCTS WHERE ProductName = 'Bread' )`);
await db.query(`INSERT INTO PRODUCTS (ProductName, Price, StockQuantity, SupplierID) SELECT 'Eggs',20.00,40,6 WHERE NOT EXISTS ( SELECT 1 FROM PRODUCTS WHERE ProductName = 'Eggs' )`);
await db.query(`INSERT INTO SALES (QuantitySold, SaleDate, ProductID) SELECT 2,'2025-05-20',26 WHERE NOT EXISTS ( SELECT 1 FROM SALES WHERE ProductID=26 AND SaleDate = '2025-05-20'AND QuantitySold = 2 )`);


////////////////////////////////////////////////////////////
}catch(error)
{
 console.log("Database failed to connect");
 throw error;
 
}
}
//intailzeDataBase();

///start application from here
async function start() {
    try{
        await intailzeDataBase();
        app.listen(port,()=>
          {
             console.log("Server is running on port",port);
    
          });

    }catch(error)
    {
        console.log("app failed to run",error);
        
        
    }
    
}

start();
//////////////////////

app.use(express.json());

/*******************************************CRUD operations for the Suppliers table************************************************ */

/*********************************************Create Supplier********************** */
app.post('/createSupplier',async(req,res)=>
{
 try{
    const[SupplierName,ContactNumber]=req.body;
    const createQuery=`INSERT INTO SUPPLIERS (SupplierName, ContactNumber) VALUES(?,?)`;
    const [result]=await db.execute(createQuery,[SupplierName,ContactNumber]);
    const[supplier]=await db.execute( `SELECT * FROM SUPPLIERS WHERE SupplierID = ?`, [result.insertId]
    );
    return res.status(201).json({message:"Supplier Created Successfully",Supplier:supplier[0]});
   }catch(error)
    {
       return res.status(400).json({message:"Failed to Update Supplier",error})

    }
})
///////////////////////////////////////////////////////////////////////
/*********************************************Retrive All Suppliers********************** */
app.get('/suppliers',async(req,res)=>
{
    try{
    const[suppliers]=await db.execute( `SELECT * FROM SUPPLIERS `);
     return res.json({message:"Suppliers retrived",Suppliers:suppliers});
    }catch(error)
    {
       return res.status(400).json({message:"Failed to retrive Suppliers",error})

    }

});

//////////////////////////////////////////////////////////////////////////
/*********************************************Update Supplier********************** */
app.patch('/supplier/:id',async(req,res)=>
{
    try{
    const {id}=req.params;
    const [supplier] = await db.execute(`SELECT * FROM SUPPLIERS WHERE SupplierID = ?`,[id]);
    if(supplier.length==0)
    {
        return res.status(400).json({message:"There's No Supplier With this ID"});
    }
    const [SupplierName,ContactNumber]=req.body;
    const updateQuery=`UPDATE SUPPLIERS SET SupplierName=?,ContactNumber=? WHERE SupplierID=?`
    const[result]=await db.execute( updateQuery,[SupplierName,ContactNumber,id]);
    if(result.affectedrRows==0)
    {
      return res.status(404).json({message:"There's No  Supplier with this ID"});

    }
     const [updatesSupplier] = await db.execute(`SELECT * FROM SUPPLIERS WHERE SupplierID=?`, [id]);
    return res.json({message:"Supplier Updated Successfuly",Supplier:updatesSupplier});
    }catch(error)
    {
       return res.status(400).json({message:"Failed to Update Supplier",error})

    }
     

});
///////////////////////////////////////////////////////////////////////////////////


/*********************************************Delete Supplier********************** */
app.delete('/supplier/:id',async(req,res)=>
{
    try{
    const {id}=req.params;
    const[supplier]=await db.execute( `SELECT * FROM SUPPLIERS WHERE SupplierID=?`,[id]);
    if(supplier.length==0)
    {
        return res.status(404).json({message:"There's No Supplier with this ID"});
    }
    const deleteQuery=`DELETE FROM SUPPLIERS WHERE SupplierID=?`;
    const[result]= await db.execute(deleteQuery,[id]);
    if(result.affectedRows==0)
    {
        return res.status(404).json({message:"There's No Supplier with this ID"});
    }
    return res.json({message:"Supplier Deleted Successfully"})
     }catch(error)
     {
        return res.status(400).json({message:"Failed to delete Supplier",error})
     }
});
///////////////////////////////////////////////////////////////////////////////////
/*******************************************CRUD operations for the Products table************************************************ */

/*********************************************Create Product********************** */
app.post('/createProduct',async(req,res)=>
{
 try{
    const[ProductName,Price,StockQuantity,SupplierID]=req.body;
    const createQuery=`INSERT INTO PRODUCTS (ProductName, Price, StockQuantity, SupplierID) VALUES(?,?,?,?)`;
    const [result]=await db.execute(createQuery,[ProductName,Price,StockQuantity,SupplierID]);
    const[product]=await db.execute( `SELECT * FROM PRODUCTS WHERE ProductID = ?`, [result.insertId]
    );
   return res.status(201).json({message:"Product Created Successfully",Product:product[0]});
   }catch(error)
     {
        return res.status(400).json({message:"Failed to create Product",error})
     }
})
///////////////////////////////////////////////////////////////////////
/*********************************************Retrive All Products********************** */
app.get('/products',async(req,res)=>
{
    try{
    const[products]=await db.execute( `SELECT * FROM PRODUCTS `);
     return res.json({message:"Products retrived",Products:products});
    }catch(error)
    {
       return res.status(400).json({message:"Failed to retrive Products",error})

    }

});

//////////////////////////////////////////////////////////////////////////


///////////////////////////////////////////////////////////////////////
/*********************************************Retrive  Product By ID********************** */
app.get('/product/:id',async(req,res)=>
{
    try{
    const {id}=req.params;
    const[product]=await db.execute( `SELECT * FROM PRODUCTS WHERE ProductID=?`,[id]);
    if(product.length==0)
    {
        res.status(404).json({message:"No Product for this ID"});
    }
     return res.json({message:"Product retrived",Product:product});
    }catch(error)
    {
       return res.status(400).json({message:"Failed to retrive Product",error})

    }

});

//////////////////////////////////////////////////////////////////////////

/*********************************************Update Products********************** */
app.patch('/product/:id',async(req,res)=>
{
    try{
    const {id}=req.params;
    const [product] = await db.execute(`SELECT * FROM PRODUCTS WHERE ProductID = ?`,[id]);    
    if(product.length==0)
    {
        return res.status(400).json({message:"There's No Product With this ID"});
    }
    const [ProductName,Price,StockQuantity,SupplierID]=req.body;
    const updateQuery=`UPDATE PRODUCTS SET ProductName=?,Price=?,StockQuantity=? WHERE ProductID=? AND SupplierID=?`
    const[result]=await db.execute( updateQuery,[ProductName,Price,StockQuantity,id,SupplierID]);
    if(result.affectedRows==0)
    {
      return res.status(404).json({message:"There's No  Product with this ID or You are Not the Owner"});

    }
    const [updatesProduct] = await db.execute(`SELECT * FROM PRODUCTS WHERE ProductID=?`, [id]);
    return res.json({message:"Product Updated Successfuly",Product:updatesProduct});
    }catch(error)
    {
       return res.status(400).json({message:"Failed to Update Product",error})

    }
     

});
///////////////////////////////////////////////////////////////////////////////////


/*********************************************Delete Product********************** */
app.delete('/product/:id',async(req,res)=>
{
    try{
    const {id}=req.params;
    const[product]=await db.execute( `SELECT * FROM PRODUCTS WHERE ProductID=?`,[id]);
    if(product.length==0)
    {
        return res.status(404).json({message:"There's No Product with this ID"});
    }
    const deleteQuery=`DELETE FROM PRODUCTS WHERE ProductID=?`;
    const[result]= await db.execute(deleteQuery,[id]);
    if(result.affectedrRows==0)
    {
        return res.status(404).json({message:"There's No Product with this ID"});
    }
    return res.json({message:"Product Deleted Successfully"})
     }catch(error)
     {
        return res.status(400).json({message:"Failed to delete Product",error})
     }
});
///////////////////////////////////////////////////////////////////////////////////
///////////////////////////////////////////////////////////////////////////////////
/*******************************************CRUD operations for the Sales table************************************************ */

/*********************************************Record a Sale********************** */
app.post('/recordSale',async(req,res)=>
{
 try{
    const[ProductID,QuantitySold,SaleDate]=req.body;
    const[product]=await db.execute( `SELECT * FROM SALES WHERE ProductID = ?`, [ProductID]);
    if(product.length==0)
    {
        return res.status(400).json({message:"There's No Product with this ID"})
    }
    const createQuery=`INSERT INTO SALES (ProductID, QuantitySold, SaleDate) VALUES(?,?,?)`;
    const [result]=await db.execute(createQuery,[ProductID,QuantitySold,SaleDate]);
    const[sale]=await db.execute( `SELECT * FROM SALES WHERE SaleID = ?`, [result.insertId]
    );
   return res.status(201).json({message:"Sale Recorded Successfully",Sale:sale[0]});
   }catch(error)
     {
        return res.status(400).json({message:"Failed to record a sale",error})
     }
})
///////////////////////////////////////////////////////////////////////

/*********************************************Retrive All Sales********************** */
app.get('/sales',async(req,res)=>
{
    try{
    const[sales]=await db.execute( `SELECT * FROM SALES `);
     return res.json({message:"Sales retrived",Sales:sales});
    }catch(error)
    {
       return res.status(400).json({message:"Failed to retrive Sales",error})

    }

});

//////////////////////////////////////////////////////////////////////////


///////////////////////////////////////////////////////////////////////
/*********************************************Retrive a Sale By ProductID********************** */
app.get('/sale/:id',async(req,res)=>
{
    try{
    const {id}=req.params;
    const[sale]=await db.execute( `SELECT * FROM SALES WHERE ProductID=?`,[id]);
    if(sale.length==0)
    {
        res.status(404).json({message:"No Sale for this ProductID"});
    }
     return res.json({message:"Sale retrived",Sale:sale});
    }catch(error)
    {
       return res.status(400).json({message:"Failed to retrive the Sale",error})

    }

});

//////////////////////////////////////////(5)////////////////////////////////

/********************Add a Category column to the Products table. *//////////////////////////////
app.post('/addCategory',async(req,res)=>
{
    try{
   
    await db.execute( `ALTER TABLE PRODUCTS  ADD COLUMN Category VARCHAR(100)`);
     return res.json({ message: "Category column added successfully"});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to add Category", error });
    }
})


///////////////////////////////////////////////////////////////////////////////////////





/************************************************Remove Category Column********************** */

app.patch('/removeCategory',async(req,res)=>
{
    try{
   
    await db.execute( `ALTER TABLE PRODUCTS  DROP COLUMN Category `);
     return res.json({ message: "Category column removed successfully"});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to remove Category", error });
    }
})

//////////////////////////////////////////////////////////////////////////////////////////////

/********************Change ContactNumber column to Varchar(15) in Suppliers table. *//////////////////////////////
app.patch('/changeContactNumber',async(req,res)=>
{
    try{
   
    await db.execute( `ALTER TABLE SUPPLIERS MODIFY COLUMN ContactNumber VARCHAR(15)`);
     return res.json({ message: "ContactNumber column changed successfully"});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to change ContactNumber", error });
    }
})


///////////////////////////////////////////////////////////////////////////////////////
/**********************************Add a NOT NULL constraint to ProductName.  ********************** */

app.patch('/changeContactNumber',async(req,res)=>
{
    try{
   
    await db.execute( `ALTER TABLE SUPPLIERS MODIFY COLUMN ContactNumber VARCHAR(15)`);
     return res.json({ message: "ContactNumber column changed successfully"});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to change ContactNumber", error });
    }
})

////////////////////////////////////////////////////////////////////////////////


///////////////////////////////////////////////////////////////////////////////////////
/**********************************Add a NOT NULL constraint to ProductName  ********************** */

app.patch('/addConstraint',async(req,res)=>
{
    try{
   
    await db.execute( `ALTER TABLE PRODUCTS MODIFY COLUMN ProductName VARCHAR(100) NOT NULL`);
     return res.json({ message: "ProductName column changed successfully"});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to change ProductName", error });
    }
})

////////////////////////////////////////////////////////////////////////////////
/****************************(7) Create an API endpoint to update the price of 'Bread' to 25.00.************ */
app.patch('/updateBread',async (req,res) => {
  
    
    try{
   
    await db.execute( `UPDATE  PRODUCTS SET Price=25.00 WHERE ProductName='Bread' `);
     return res.json({ message: "Price of Bread changed successfully"});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to change Price of Bread", error });
    }
})


////////////////////////////////////////////////////////////////////////////////////////////
/**************************************(8) Create an API endpoint to delete the product 'Eggs'. ****** */

app.delete('/deleteEggsProduct',async (req,res) => {
  
    
    try{
   
    await db.execute( `DELETE FROM  PRODUCTS  WHERE ProductName='Eggs' `);
     return res.json({ message: "Eggs deleted successfully"});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to Eggs Product", error });
    }
})


///////////////////////////////////////////////////////////////////////////////////////////////////
/*****************(9)  retrieve the total quantity sold for each product using SQL aggregate functions */

app.get('/totalQuantitySold',async (req,res) => {
  
    
    try{
   
    const [result]=await db.execute( `SELECT p.ProductID, p.ProductName ,SUM(s.QuantitySold) AS TotalQuantitySold  FROM
           SALES s JOIN PRODUCTS  p 
           ON s.productID=p.ProductID
           GROUP BY p.ProductID ,p.ProductName`);
     return res.json({ message: "Report For Retriving Total Quantity Sold:",result});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to retrive TotalQuantitySold", error });
    }
})

/////////////////////////////////////////////////////////////////////////////////////////////////
/*************************************(10)  retrieve the product with the highest stock quantity */

app.get('/highestStockQantity',async (req,res) => {
  
    
    try{
   
    const [result]=await db.execute( `SELECT max(StockQuantity) AS HighestStockQuantity  FROM PRODUCTS`);
     return res.json({ message: "Report For Retriving Highest Stock Quantity:",result});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to retrive HighestStockQuantity", error });
    }
})



///////////////////////////////////////////////////////////////////////////////////////////////

/************************************(11)  retrieve suppliers whose names start with 'F'******* */



app.get('/suppliersStartF',async (req,res) => {
  
    
    try{
   
    const [result]=await db.execute( `SELECT * FROM SUPPLIERS WHERE SupplierName LIKE 'F%'`);
     return res.json({ message: "Report For Retriving Suppliers whose names start with 'F':",result});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to retrive Suppliers whose names start with 'F'", error });
    }
})


////////////////////////////////////////////////////////////////////////////////////////////


/**************************************** (12)retrieve all products that have never been sold *******/

app.get('/productsNeverSold',async (req,res) => {
  
    
    try{
   
    const [result]=await db.execute( `SELECT p.*   FROM PRODUCTS p
           LEFT JOIN  SALES s 
           ON p.productID=s.ProductID
           WHERE s.ProductID IS NULL`);
     return res.json({ message: "Report For Retriving Products Never Sold:",result});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to retrive productsNeverSold", error });
    }
})


///////////////////////////////////////////////////////////////////////////////////////////////


/**************************************** (13) retrieve all sales *******/


app.get('/allSalesProducts',async (req,res) => {
  
    
    try{
   
    const [result]=await db.execute( `SELECT p.ProductName,s.QuantitySold,s.SaleDate   FROM PRODUCTS p
           RIGHT JOIN  SALES s 
           ON p.productID=s.ProductID
         `);
     return res.json({ message: "Report For Retriving all Sales Products:",result});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to retrive allSalesProducts", error });
    }
})




///////////////////////////////////////////////////////////////////////////////////////////////


/**************************************** (14) SQL script or secure administrative endpoint to create a MySQL user named store_manager *******/
/**************************************** (15) Revoke the UPDATE permission from “store_manager”*******/
/**************************************** (16) Grant DELETE permission to “store_manager” only on the Sales table”*******/


app.post('/createUser',async (req,res) => {
  
    
    try{
    
         const adminKey = req.headers['admin-key'];
        // console.log("Header:", adminKey);
        //console.log("ENV:", process.env.ADMIN_KEY);
           if (adminKey !== process.env.ADMIN_KEY) {
            return res.status(401).json({
                message: "Unauthorized"
            });
        }
      const [users] = await db.execute(`SELECT User FROM mysql.user WHERE User = 'store_manager' AND Host = 'localhost'`);
      if(users.length==0)
      {
        //CREATE User
      await db.execute( `CREATE USER 'store_manager'@'localhost' IDENTIFIED BY 'secure_password' `);

      }
      // Grant SELECT, INSERT, UPDATE
     await db.execute(`GRANT SELECT, INSERT ,UPDATE ON retailstore.* TO 'store_manager'@'localhost'`);
     const [user] = await db.execute(` SELECT User, Host FROM mysql.user WHERE User = 'store_manager' `);
    
     //////////////// 15.REVOKE UPDATE////////////////////////
   
     await db.execute( `REVOKE UPDATE ON retailstore.* FROM 'store_manager'@'localhost' `);
    
     ////////////////////////16 Grant DELETE permission on the Sales table. (0.5 Grade)  
   
     await db.execute(`GRANT DELETE ON retailstore.Sales TO 'store_manager'@'localhost';`);
    //////////////////////////////////////////////////////
     return res.json({ message: "New User:",user});
    }catch (error) 
    {
        return res.status(400).json({ message: "Failed to Create User",error: error.message });
    }
})



///////////////////////////////////////////////////////////////////////////////////////////////




///////////////////////////////////////////////////////////////////////////////////////////////



app.get('/',(req,res)=>
{
    return res.json({message:"homePage"});
})

///////////////////////////////////////////////////////////////////////////
app.use((req,res)=>
{
    console.log("Invalid Route");
    
    return res.status(404).json({message:"Invalid Route"})
})