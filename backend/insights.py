from pyspark.sql.functions import col, isnan, isnull

def get_insights(raw_df, clean_df):
    """
    Generate data quality insights from the raw and cleaned PySpark dataframes.
    """
    try:
        total_rows = raw_df.count()
    except Exception as e:
        print("Error counting raw_df:", e)
        total_rows = 0
        
    if total_rows == 0:
        return {
            "totalRows": 0,
            "missingValues": {},
            "dataQualityScore": 0,
            "errorBreakdown": {}
        }
        
    # Calculate Missing Values per column
    missing_dict = {}
    for c in raw_df.columns:
        # String comparison can fail for non-string columns, so handle carefully
        if dict(raw_df.dtypes)[c] == 'string':
            missing_count = raw_df.filter(
                col(c).isNull() | isnan(col(c)) | (col(c) == "") | (col(c) == "Unknown") | (col(c).cast("string").rlike("(?i)^na$"))
            ).count()
        else:
            missing_count = raw_df.filter(col(c).isNull() | isnan(col(c))).count()
        missing_dict[c] = missing_count
        
    total_missing = sum(missing_dict.values())
    total_cells = total_rows * len(raw_df.columns)
    
    # Simple Data Quality Score based on completness
    dq_score = 100.0
    if total_cells > 0:
        dq_score = max(0.0, 100 - (total_missing / total_cells) * 100)
        
    # Duplicate Count
    unique_rows = raw_df.dropDuplicates().count()
    duplicate_rows = total_rows - unique_rows
    
    # Calculate Data Quality reduction due to duplicates
    if duplicate_rows > 0:
        duplicate_penalty = (duplicate_rows / total_rows) * 10
        dq_score = max(0.0, dq_score - duplicate_penalty)
    
    error_breakdown = [
        {"type": "Missing Values", "count": total_missing},
        {"type": "Duplicates", "count": duplicate_rows}
    ]
    
    return {
        "totalRows": total_rows,
        "missingValues": missing_dict,
        "dataQualityScore": round(dq_score, 1),
        "errorBreakdown": error_breakdown
    }
