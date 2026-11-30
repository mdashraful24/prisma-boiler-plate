import cookieParser from "cookie-parser";
import cors from "cors";
import express, {
	type Application,
	type Request,
	type Response,
} from "express";
import helmet from "helmet";
import httpStatus from "http-status";
import config from "./app/config";
import { blockDirectBrowserAccess } from "./app/middlewares/blockDirectBrowserAccess";
import { globalErrorHandler } from "./app/middlewares/globalErrorHandler";
import { notFound } from "./app/middlewares/notFound";
import { appLimiter } from "./app/middlewares/rateLimit";
import { sendResponse } from "./app/utils/sendResponse";

const API_PREFIX = `/api/${config.api_version}`;

const app: Application = express();

app.use(helmet());

app.use(
	cors({
		origin: config.frontend_url,
		credentials: true,
	}),
);

app.use(blockDirectBrowserAccess);

app.use(`${API_PREFIX}`, appLimiter);

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

app.use(`${API_PREFIX}/health`, (_req: Request, res: Response) => {
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Server is healthy.",
		data: {
			status: "Healthy",
			author: config.project_author,
		},
	});
});

app.get("/", (_req: Request, res: Response) => {
	sendResponse(res, {
		statusCode: httpStatus.OK,
		success: true,
		message: "Welcome to the API. The server is running successfully.",
		data: {
			status: "Healthy",
			author: config.project_author,
		},
	});
});

app.use(globalErrorHandler);
app.use(notFound);

export default app;
