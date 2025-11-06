import { pgTable, integer, text, timestamp, foreignKey, bigint, real, varchar, boolean } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const userTable = pgTable("user_table", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "user_table_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	userName: text("user_name"),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const postTable = pgTable("post_table", {
	// You can use { mode: "bigint" } if numbers are exceeding js number limitations
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "post_table_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	message: text(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	userId: integer("user_id"),
}, (table) => [
	foreignKey({
			columns: [table.userId],
			foreignColumns: [userTable.id],
			name: "post_table_user_id_fkey"
		}).onUpdate("cascade"),
]);

// Crypto Trader Rankings Tables

export const tradersTable = pgTable("traders", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "traders_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	address: varchar("address", { length: 42 }).notNull().unique(),
	ensName: varchar("ens_name", { length: 255 }),
	avatar: text(),

	// Scoring metrics
	totalScore: real("total_score").notNull().default(0),
	roiScore: real("roi_score").notNull().default(0),
	consistencyScore: real("consistency_score").notNull().default(0),
	riskAdjustedScore: real("risk_adjusted_score").notNull().default(0),
	volumeScore: real("volume_score").notNull().default(0),
	activityScore: real("activity_score").notNull().default(0),

	// Trading statistics
	totalTrades: integer("total_trades").notNull().default(0),
	winningTrades: integer("winning_trades").notNull().default(0),
	losingTrades: integer("losing_trades").notNull().default(0),
	winRate: real("win_rate").notNull().default(0), // percentage
	totalVolume: real("total_volume").notNull().default(0), // in USD
	totalProfitLoss: real("total_profit_loss").notNull().default(0), // in USD
	roi: real("roi").notNull().default(0), // percentage

	// Portfolio info
	currentPortfolioValue: real("current_portfolio_value").notNull().default(0),

	// Activity tracking
	activeDays: integer("active_days").notNull().default(0),
	lastActiveAt: timestamp("last_active_at", { withTimezone: true, mode: 'string' }),
	isActive: boolean("is_active").notNull().default(true), // active within last 7 days

	// Metadata
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
});

export const tradesTable = pgTable("trades", {
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "trades_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	traderId: integer("trader_id").notNull(),

	// Trade details
	timestamp: timestamp("timestamp", { withTimezone: true, mode: 'string' }).notNull(),
	action: varchar("action", { length: 10 }).notNull(), // 'buy' or 'sell'
	asset: varchar("asset", { length: 20 }).notNull(), // 'ETH', 'BTC', 'SOL', etc.
	assetName: varchar("asset_name", { length: 100 }), // 'Ethereum', 'Bitcoin', etc.
	amount: real("amount").notNull(), // amount of asset
	priceUsd: real("price_usd").notNull(), // price per unit in USD
	totalValueUsd: real("total_value_usd").notNull(), // amount * priceUsd

	// Profit/Loss tracking
	profitLoss: real("profit_loss"), // null for buys, calculated for sells
	profitLossPercentage: real("profit_loss_percentage"), // null for buys, calculated for sells

	// Transaction details
	txHash: varchar("tx_hash", { length: 66 }), // blockchain transaction hash
	gasFeesUsd: real("gas_fees_usd"), // transaction fees in USD

	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
		columns: [table.traderId],
		foreignColumns: [tradersTable.id],
		name: "trades_trader_id_fkey"
	}).onDelete("cascade").onUpdate("cascade"),
]);

export const holdingsTable = pgTable("holdings", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "holdings_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	traderId: integer("trader_id").notNull(),

	// Asset details
	asset: varchar("asset", { length: 20 }).notNull(), // 'ETH', 'BTC', 'SOL', etc.
	assetName: varchar("asset_name", { length: 100 }), // 'Ethereum', 'Bitcoin', etc.
	amount: real("amount").notNull(), // current amount held
	averageBuyPrice: real("average_buy_price").notNull(), // average price paid
	currentPriceUsd: real("current_price_usd").notNull(), // current market price
	valueUsd: real("value_usd").notNull(), // amount * currentPriceUsd

	// Performance
	costBasis: real("cost_basis").notNull(), // total amount paid for this asset
	unrealizedProfitLoss: real("unrealized_profit_loss").notNull(), // valueUsd - costBasis
	unrealizedProfitLossPercentage: real("unrealized_profit_loss_percentage").notNull(),
	allocationPercentage: real("allocation_percentage").notNull(), // % of portfolio

	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
		columns: [table.traderId],
		foreignColumns: [tradersTable.id],
		name: "holdings_trader_id_fkey"
	}).onDelete("cascade").onUpdate("cascade"),
]);

export const rankingsHistoryTable = pgTable("rankings_history", {
	id: bigint({ mode: "number" }).primaryKey().generatedAlwaysAsIdentity({ name: "rankings_history_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 9223372036854775807, cache: 1 }),
	traderId: integer("trader_id").notNull(),

	// Ranking details
	rank: integer("rank").notNull(),
	score: real("score").notNull(),
	period: varchar("period", { length: 20 }).notNull(), // '7d', '30d', '90d', 'all'

	// Snapshot data
	totalTrades: integer("total_trades").notNull(),
	roi: real("roi").notNull(),
	totalVolume: real("total_volume").notNull(),

	snapshotDate: timestamp("snapshot_date", { withTimezone: true, mode: 'string' }).notNull(),
	createdAt: timestamp("created_at", { withTimezone: true, mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
		columns: [table.traderId],
		foreignColumns: [tradersTable.id],
		name: "rankings_history_trader_id_fkey"
	}).onDelete("cascade").onUpdate("cascade"),
]);
