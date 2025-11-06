import { relations } from "drizzle-orm/relations";
import { userTable, postTable, tradersTable, tradesTable, holdingsTable, rankingsHistoryTable } from "./schema";

export const postTableRelations = relations(postTable, ({one}) => ({
	userTable: one(userTable, {
		fields: [postTable.userId],
		references: [userTable.id]
	}),
}));

export const userTableRelations = relations(userTable, ({many}) => ({
	postTables: many(postTable),
}));

// Crypto Trader Relations

export const tradersTableRelations = relations(tradersTable, ({many}) => ({
	trades: many(tradesTable),
	holdings: many(holdingsTable),
	rankingsHistory: many(rankingsHistoryTable),
}));

export const tradesTableRelations = relations(tradesTable, ({one}) => ({
	trader: one(tradersTable, {
		fields: [tradesTable.traderId],
		references: [tradersTable.id]
	}),
}));

export const holdingsTableRelations = relations(holdingsTable, ({one}) => ({
	trader: one(tradersTable, {
		fields: [holdingsTable.traderId],
		references: [tradersTable.id]
	}),
}));

export const rankingsHistoryTableRelations = relations(rankingsHistoryTable, ({one}) => ({
	trader: one(tradersTable, {
		fields: [rankingsHistoryTable.traderId],
		references: [tradersTable.id]
	}),
}));