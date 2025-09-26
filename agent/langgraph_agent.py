import os
import pandas as pd
from sqlalchemy import create_engine, text
from langchain_openai import ChatOpenAI
from langgraph.graph import StateGraph, END
from typing import TypedDict, Annotated, Sequence
from langchain_core.messages import HumanMessage, BaseMessage, AIMessage
import re

# ----------------------
# Custom Exceptions
# ----------------------
class InvalidSQLQuery(Exception):
    """Raised when SQL query is invalid or potentially dangerous."""
    pass

class QueryExecutionError(Exception):
    """Raised when database query execution fails."""
    pass

# ----------------------
# SQL Validator
# ----------------------
def validate_sql(query: str) -> bool:
    """
    Basic SQL validation to prevent dangerous operations.
    Returns True if query is safe, False otherwise.
    """
    if not query or not query.strip():
        return False
    
    # Convert to lowercase for checking
    query_lower = query.lower().strip()
    
    # Disallow dangerous operations
    dangerous_keywords = [
        'drop', 'delete', 'truncate', 'alter', 'create', 
        'insert', 'update', 'grant', 'revoke', 'exec', 
        'execute', 'sp_', 'xp_'
    ]
    
    for keyword in dangerous_keywords:
        if keyword in query_lower:
            return False
    
    # Must start with SELECT
    if not query_lower.startswith('select'):
        return False
    
    # Basic syntax check - must contain FROM
    if 'from' not in query_lower:
        return False
    
    # Check for balanced parentheses
    if query.count('(') != query.count(')'):
        return False
    
    return True

# ----------------------
# DB Setup
# ----------------------
def get_db_connection():
    """Initialize database connection with proper error handling."""
    # Try to get from environment variable first, then use hardcoded fallback
    DB_URI = os.getenv("DB_URI")
    
    if not DB_URI:
        print("⚠️  DB_URI environment variable not set, using default connection...")
        DB_URI = "postgresql://postgres:7575@localhost:5432/canvas"
    
    print(f"🔗 Connecting to: {DB_URI}")
    
    try:
        engine = create_engine(DB_URI)
        # Test connection
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        print("✅ Database connection successful!")
        return engine, None
    except Exception as e:
        error_msg = f"Database connection failed: {str(e)}"
        print(f"❌ {error_msg}")
        return None, error_msg

# Initialize database connection
ENGINE, CONNECTION_ERROR = get_db_connection()

def run_query(query: str) -> pd.DataFrame:
    """Run query safely with validation + error handling."""
    if ENGINE is None:
        raise QueryExecutionError(f"Database not available: {CONNECTION_ERROR}")
    
    print(f"🔍 Executing query: {query}")
    
    try:
        # Validate SQL before execution
        if not validate_sql(query):
            raise InvalidSQLQuery("Invalid SQL query structure")

        with ENGINE.connect() as conn:
            result = conn.execute(text(query))
            df = pd.DataFrame(result.fetchall(), columns=result.keys())
            print(f"📊 Query returned {len(df)} rows")
            
            if df.empty:
                return pd.DataFrame({"message": ["No results found for query"]})
            return df

    except InvalidSQLQuery as e:
        print(f"❌ SQL Validation Error: {e}")
        raise e
    except Exception as e:
        print(f"❌ Database Error: {e}")
        raise QueryExecutionError(f"Database query failed: {e}")

def get_table_schema(table_name: str = "sales_data") -> str:
    """Fetch schema dynamically from database for guiding LLM."""
    if ENGINE is None:
        return f"Database connection error: {CONNECTION_ERROR}"
    
    print(f"🔍 Getting schema for table: {table_name}")
    
    try:
        # First check if table exists by trying to query it
        test_query = f"SELECT * FROM {table_name} LIMIT 1"
        test_df = run_query(test_query)
        
        if test_df.empty or "message" in test_df.columns:
            # Try to list available tables
            try:
                tables_query = """
                SELECT table_name 
                FROM information_schema.tables 
                WHERE table_schema = 'public'
                ORDER BY table_name
                """
                tables_df = run_query(tables_query)
                available_tables = [row['table_name'] for _, row in tables_df.iterrows()]
                return f"Table '{table_name}' not found. Available tables: {available_tables}"
            except:
                return f"Table '{table_name}' not found and could not list available tables"
        
        # Get table schema using information_schema
        schema_query = f"""
        SELECT column_name, data_type, is_nullable
        FROM information_schema.columns 
        WHERE table_name = '{table_name}'
        ORDER BY ordinal_position
        """
        
        try:
            schema_df = run_query(schema_query)
            if not schema_df.empty:
                schema_info = "\n".join([
                    f"{row['column_name']} ({row['data_type']})" 
                    for _, row in schema_df.iterrows()
                ])
                print(f"✅ Schema retrieved: {schema_info}")
                return schema_info
        except Exception as e:
            print(f"❌ Schema query failed: {e}")
        
        # Fallback: use column names from test query
        if not test_df.empty:
            columns = test_df.columns.tolist()
            schema_info = f"Columns: {', '.join(columns)}"
            print(f"✅ Schema from sample data: {schema_info}")
            return schema_info
        
        return f"Could not determine schema for table: {table_name}"
        
    except Exception as e:
        print(f"❌ Schema retrieval error: {e}")
        return f"Error retrieving schema: {str(e)}"

# ----------------------
# LangGraph State
# ----------------------
class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], ...]

# ----------------------
# Tools
# ----------------------
def query_sales_data(user_question: str) -> str:
    """Generate SQL, validate, and fetch from sales_data table."""
    print(f"🤔 Processing question: {user_question}")
    
    # Check database connection first
    if ENGINE is None:
        return f"❌ Database connection error: {CONNECTION_ERROR}\n\nPlease check:\n1. PostgreSQL server is running\n2. DB_URI environment variable is correct\n3. Database 'beverage_sales' exists\n4. Credentials are valid"
    
    try:
        schema = get_table_schema("sales_data")
        print(f"📋 Schema: {schema}")
        
        if "error" in schema.lower() or "not found" in schema.lower():
            return f"Database setup issue: {schema}"

        llm = ChatOpenAI(model="gpt-4o-mini", temperature=0)
        prompt = f"""
        You are an SQL assistant for a beverage sales database.
        
        Database schema (sales_data table):
        {schema}

        Convert the user question into a valid PostgreSQL SELECT query. 
        - Only query the sales_data table
        - Return ONLY the SQL query, no explanations or formatting
        - Be precise with column names
        - Use LIMIT to prevent overwhelming results

        User Question: {user_question}
        
        Examples:
        - "Show brand names" → SELECT DISTINCT brand_name FROM sales_data LIMIT 50
        - "Brand names and sales" → SELECT brand_name, sale_amount FROM sales_data LIMIT 50
        """

        sql_response = llm.invoke([HumanMessage(content=prompt)])
        sql_query = sql_response.content.strip()
        
        # Clean up the SQL query (remove code block formatting if present)
        sql_query = re.sub(r'^```sql\s*', '', sql_query, flags=re.IGNORECASE)
        sql_query = re.sub(r'^```\s*', '', sql_query)
        sql_query = re.sub(r'\s*```$', '', sql_query)
        sql_query = sql_query.strip()
        
        print(f"🔍 Generated SQL: {sql_query}")

        # Execute the query and get results
        df = run_query(sql_query)
        
        # Check if query execution failed
        if "message" in df.columns and len(df) == 1:
            return f"No results found for your query: {user_question}"
        
        # Format results in a user-friendly way
        if len(df) == 0:
            return f"No data found for: {user_question}"
        
        # Create a nice response
        response = f"Here are the results for '{user_question}':\n\n"
        
        if len(df) > 50:
            response += f"Found {len(df)} total records. Showing first 50:\n\n"
            display_df = df.head(50)
        else:
            response += f"Found {len(df)} records:\n\n"
            display_df = df
        
        # Format the table nicely
        # response += display_df.to_string(index=False, max_colwidth=40)
        response += display_df.to_markdown(index=False)
        
        if len(df) > 50:
            response += f"\n\n... and {len(df) - 50} more records"
        
        return response
        
    except (InvalidSQLQuery, QueryExecutionError) as e:
        error_msg = f"Query Error: {str(e)}"
        print(f"❌ {error_msg}")
        return f"I encountered an error while processing your request: {error_msg}"
    except Exception as e:
        error_msg = f"Unexpected error: {str(e)}"
        print(f"❌ {error_msg}")
        return f"Sorry, I encountered an unexpected error: {error_msg}"

# ----------------------
# LangGraph Workflow
# ----------------------
def agent_node(state: AgentState):
    """Process user query and return results."""
    user_msg = state["messages"][-1]["content"]
    
    result = query_sales_data(user_msg)
    
    response_message = AIMessage(
        content=result
    )
    
    return {"messages": state["messages"] + [response_message]}

# Create the graph
graph = StateGraph(AgentState)
graph.add_node("query_node", agent_node)
graph.set_entry_point("query_node")
graph.add_edge("query_node", END)

# Compile without checkpointer - LangGraph API handles persistence
agent_app = graph.compile()

# Print initialization status
if ENGINE is None:
    print("🚨 WARNING: Database connection failed. Agent will not work properly.")
    print("Please ensure:")
    print("1. PostgreSQL server is running")
    print("2. DB_URI environment variable is set correctly")  
    print("3. Database 'beverage_sales' exists")
    print("4. Table 'sales_data' exists with data")
else:
    print("🚀 Agent initialized successfully!")
    print("You can now ask questions like:")
    print("- 'Show brand names and sale values'")
    print("- 'What are the top 10 sales records?'")
    print("- 'Show me all unique brands'")