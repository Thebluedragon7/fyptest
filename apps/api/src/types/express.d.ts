declare global {
  namespace Express {
    interface User {
      id: string;
      firstName: string;
      lastName: string;
      username: string;
      createdAt: Date;
    }

    interface Request {
      human?: {
        id: string;
      };
    }
  }
}

export {};
