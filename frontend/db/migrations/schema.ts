import { pgTable, uuid, text, numeric, timestamp, bigint } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const sales = pgTable("sales", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	externalId: text("external_id"),
	productName: text("product_name"),
	buyerName: text("buyer_name"),
	buyerEmail: text("buyer_email"),
	amount: numeric(),
	status: text(),
	purchaseDate: timestamp("purchase_date", { withTimezone: true, mode: 'string' }),
	platform: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const invoices = pgTable("invoices", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	externalId: text("external_id"),
	invoiceNumber: text("invoice_number"),
	customerName: text("customer_name"),
	customerEmail: text("customer_email"),
	amount: numeric(),
	issueDate: timestamp("issue_date", { withTimezone: true, mode: 'string' }),
	status: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	type: text(),
});

export const dailyComparison = pgTable("daily_comparison", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	date: timestamp({ withTimezone: true, mode: 'string' }),
	totalPlataformas: numeric("total_plataformas"),
	totalNotazz: numeric("total_notazz"),
	difference: numeric(),
	status: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const syncLogs = pgTable("sync_logs", {
	id: uuid().defaultRandom().primaryKey().notNull(),
	source: text(),
	runDate: timestamp("run_date", { withTimezone: true, mode: 'string' }),
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	recordsFetched: bigint("records_fetched", { mode: "number" }),
	status: text(),
	errorMessage: text("error_message"),
});
