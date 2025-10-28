import {pgTable, uuid, text, numeric, timestamp, bigint} from "drizzle-orm/pg-core";


export const invoices = pgTable("invoices", {
    id: uuid("id").defaultRandom().primaryKey(),
    external_id: text("external_id").notNull(),
    invoice_number: text("invoice_number").notNull(),
    customer_name: text("customer_name").notNull(),
    customer_email: text("customer_email").notNull(),
    amount: numeric("amount"),
    issue_date: timestamp("issue_date", { withTimezone: true }).notNull(),
    status: text("status").notNull(),
    type: text("type").notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sales = pgTable("sales", {
    id: uuid("id").defaultRandom().primaryKey(),
    exteranl_id: text("external_id").notNull(),
    product_name: text("product_name").notNull(),
    buyer_name: text("buyer_name").notNull(),
    buyer_email: text("buyer_email").notNull(),
    amount: numeric("amount"),
    status: text("status").notNull(),
    purchase_date: timestamp("purchase_date", { withTimezone: true }).notNull(),
    platform: text("platform").notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sync_logs = pgTable("sync_logs", {
    id: uuid("id").defaultRandom().primaryKey(),
    source: text("source").notNull(),
    run_date: timestamp("run_date", { withTimezone: true }).defaultNow().notNull(),
    records_fetched: bigint("records_fetched", {mode: 'number'}).notNull(),
    status: text("status").notNull(),
    error_message: text("error_message"),
});