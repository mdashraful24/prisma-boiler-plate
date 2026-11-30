import app from "./app";
import config from "./app/config";
import { transporter } from "./app/lib/nodemailer";
import { prisma } from "./app/lib/prisma";
import { redisClient } from "./app/lib/redis";
import logger from "./app/logger";
import { seedSuperAdmin } from "./app/utils/seed";

async function main() {
	try {
		await prisma.$connect();
		logger.info("Connected to the database successfully.");

		try {
			await redisClient.connect();
			logger.info("Redis connected successfully.");
		} catch (error) {
			logger.warn("Redis connection failed. Continuing without Redis.", error);
		}

		try {
			await transporter.verify();
			logger.info("Nodemailer connected successfully.");
		} catch (error) {
			logger.warn("Nodemailer verification failed. Continuing without email.", error);
		}

		await seedSuperAdmin();

		app.listen(config.port, () => {
			logger.info(`Server listening on http://localhost:${config.port}`);
		});
	} catch (error) {
		logger.error("Failed to start the server:", error);
		process.exit(1);
	}
}

main();
