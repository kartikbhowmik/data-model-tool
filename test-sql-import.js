
import { convertSQLToDSL } from './src/utils/sqlImport.js'
import { parseDSL } from './src/utils/parser.js'

const sql = `CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  status VARCHAR(20) DEFAULT 'active',
  is_visible BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id BIGSERIAL PRIMARY KEY,
  category_id INTEGER NOT NULL,
  name VARCHAR(150) NOT NULL,
  sku VARCHAR(50) UNIQUE,
  price NUMERIC(10,2) DEFAULT 0.00,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);
`


const dsl = convertSQLToDSL(sql)

console.log('GENERATED DSL:')
console.log(dsl)

const result = parseDSL(dsl)

console.log('\nPARSER RESULT:')
console.log(result.success)
console.log(result.error)
