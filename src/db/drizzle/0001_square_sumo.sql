CREATE TABLE "holdings" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "holdings_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"trader_id" integer NOT NULL,
	"asset" varchar(20) NOT NULL,
	"asset_name" varchar(100),
	"amount" real NOT NULL,
	"average_buy_price" real NOT NULL,
	"current_price_usd" real NOT NULL,
	"value_usd" real NOT NULL,
	"cost_basis" real NOT NULL,
	"unrealized_profit_loss" real NOT NULL,
	"unrealized_profit_loss_percentage" real NOT NULL,
	"allocation_percentage" real NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rankings_history" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "rankings_history_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854776000 START WITH 1 CACHE 1),
	"trader_id" integer NOT NULL,
	"rank" integer NOT NULL,
	"score" real NOT NULL,
	"period" varchar(20) NOT NULL,
	"total_trades" integer NOT NULL,
	"roi" real NOT NULL,
	"total_volume" real NOT NULL,
	"snapshot_date" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "traders" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "traders_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"address" varchar(42) NOT NULL,
	"ens_name" varchar(255),
	"avatar" text,
	"total_score" real DEFAULT 0 NOT NULL,
	"roi_score" real DEFAULT 0 NOT NULL,
	"consistency_score" real DEFAULT 0 NOT NULL,
	"risk_adjusted_score" real DEFAULT 0 NOT NULL,
	"volume_score" real DEFAULT 0 NOT NULL,
	"activity_score" real DEFAULT 0 NOT NULL,
	"total_trades" integer DEFAULT 0 NOT NULL,
	"winning_trades" integer DEFAULT 0 NOT NULL,
	"losing_trades" integer DEFAULT 0 NOT NULL,
	"win_rate" real DEFAULT 0 NOT NULL,
	"total_volume" real DEFAULT 0 NOT NULL,
	"total_profit_loss" real DEFAULT 0 NOT NULL,
	"roi" real DEFAULT 0 NOT NULL,
	"current_portfolio_value" real DEFAULT 0 NOT NULL,
	"active_days" integer DEFAULT 0 NOT NULL,
	"last_active_at" timestamp with time zone,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "traders_address_unique" UNIQUE("address")
);
--> statement-breakpoint
CREATE TABLE "trades" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "trades_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854776000 START WITH 1 CACHE 1),
	"trader_id" integer NOT NULL,
	"timestamp" timestamp with time zone NOT NULL,
	"action" varchar(10) NOT NULL,
	"asset" varchar(20) NOT NULL,
	"asset_name" varchar(100),
	"amount" real NOT NULL,
	"price_usd" real NOT NULL,
	"total_value_usd" real NOT NULL,
	"profit_loss" real,
	"profit_loss_percentage" real,
	"tx_hash" varchar(66),
	"gas_fees_usd" real,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "post_table" ALTER COLUMN "id" SET MAXVALUE 9223372036854776000;--> statement-breakpoint
ALTER TABLE "post_table" ADD COLUMN "user_id" integer;--> statement-breakpoint
ALTER TABLE "holdings" ADD CONSTRAINT "holdings_trader_id_fkey" FOREIGN KEY ("trader_id") REFERENCES "public"."traders"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "rankings_history" ADD CONSTRAINT "rankings_history_trader_id_fkey" FOREIGN KEY ("trader_id") REFERENCES "public"."traders"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "trades" ADD CONSTRAINT "trades_trader_id_fkey" FOREIGN KEY ("trader_id") REFERENCES "public"."traders"("id") ON DELETE cascade ON UPDATE cascade;--> statement-breakpoint
ALTER TABLE "post_table" ADD CONSTRAINT "post_table_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."user_table"("id") ON DELETE no action ON UPDATE cascade;