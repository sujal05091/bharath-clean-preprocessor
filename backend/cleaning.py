import os
import re
import tempfile
from pyspark.sql import SparkSession
from pyspark.sql.functions import col, udf, trim, when, lower
from pyspark.sql.types import StringType

def get_spark_session():
    # Safe fallback for local execution on Windows without fully integrated Hadoop
    temp_dir = tempfile.gettempdir()
    if 'HADOOP_HOME' not in os.environ:
        os.environ['HADOOP_HOME'] = temp_dir
        
    return SparkSession.builder \
        .appName("BharatClean") \
        .master("local[*]") \
        .config("spark.driver.bindAddress", "127.0.0.1") \
        .config("spark.sql.warehouse.dir", temp_dir) \
        .getOrCreate()

def normalize_amount(val):
    if not val: return val
    val = str(val).upper().strip()
    try:
        if 'L' in val or 'LAKH' in val:
            num = float(re.sub(r'[^\d.]', '', val))
            return str(num * 100000)
        elif 'CR' in val or 'CRORE' in val:
            num = float(re.sub(r'[^\d.]', '', val))
            return str(num * 10000000)
        elif 'K' in val:
            num = float(re.sub(r'[^\d.]', '', val))
            return str(num * 1000)
        else:
            # Check if it's already a number
            return str(float(re.sub(r'[^\d.]', '', val)))
    except:
        return val

def normalize_city(val):
    if not val: return val
    val = str(val).upper().strip()
    mapping = {
        'BLR': 'Bengaluru',
        'BANGALORE': 'Bengaluru',
        'BOM': 'Mumbai',
        'BOMBAY': 'Mumbai',
        'MADRAS': 'Chennai',
        'CALCUTTA': 'Kolkata',
        'DEL': 'New Delhi'
    }
    return mapping.get(val, val.title())

# Register Python UDFs
amount_udf = udf(normalize_amount, StringType())
city_udf = udf(normalize_city, StringType())

def clean_dataset(df):
    """
    Simulate Databricks Pipeline logic for Indian datasets:
    1. Trim whitespaces for string columns
    2. Normalize Indian numeric formats to standard numbers
    3. Normalize City names based on known aliases
    4. Handle missing values
    """
    columns = df.columns
    
    # Simple heuristic to identify target columns
    amount_cols = [c for c in columns if 'amount' in c.lower() or 'price' in c.lower() or 'salary' in c.lower()]
    city_cols = [c for c in columns if 'city' in c.lower() or 'location' in c.lower()]
    
    clean_df = df
    
    # 1. Trim whitespaces
    for c in columns:
        if dict(clean_df.dtypes)[c] == 'string':
            clean_df = clean_df.withColumn(c, trim(col(c)))
            
    # 2. Amount normalization
    for c in amount_cols:
        clean_df = clean_df.withColumn(c, amount_udf(col(c)))
        
    # 3. City normalization
    for c in city_cols:
        clean_df = clean_df.withColumn(c, city_udf(col(c)))
        
    # 4. Naive Missing Value handling (replace clear text nulls or drop)
    clean_df = clean_df.na.fill("Unknown") # fill strings
    # Drop duplicates
    clean_df = clean_df.dropDuplicates()
    
    return clean_df
