CREATE TABLE IF NOT EXISTS workload_jwks(issuer TEXT PRIMARY KEY,keys_json TEXT NOT NULL CHECK(json_valid(keys_json)),expires_ms INTEGER NOT NULL);
