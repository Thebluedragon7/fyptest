process.env.NODE_ENV = "test";
process.env.DATABASE_URL ??=
  "mysql://fyp:fyp@localhost:3306/fyp_test?allowPublicKeyRetrieval=true";
process.env.ACCESS_TOKEN_SECRET ??= "test-access-token-secret";
process.env.REFRESH_TOKEN_SECRET ??= "test-refresh-token-secret";
process.env.SESSION_SECRET ??= "test-session-secret";
process.env.LOG_LEVEL ??= "silent";
delete process.env.REDIS_URL;
