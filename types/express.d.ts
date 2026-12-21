declare global{
    namespace Express {
        interface User {
            userId: string;
        }

        interface Request {
            validatedBody: unknown;
            user?: User;
        }
        }
}

export {};