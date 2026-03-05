{-# LANGUAGE OverloadedStrings #-}

-- =============================================================
-- ClimatePulse — Main.hs
-- Haskell backend using Scotty web framework.
-- Exposes REST API endpoints and serves climate data as JSON.
-- =============================================================

module Main where

import Web.Scotty
import ClimateAPI (fetchTemperature, fetchRainfall, fetchCO2)
import Data.Aeson (object, (.=), Value)
import Network.Wai.Middleware.Cors
  ( cors, corsRequestHeaders, simpleCorsResourcePolicy
  , corsOrigins, corsMethods )
import Network.HTTP.Types.Method (methodGet, methodOptions)
import Control.Monad.IO.Class (liftIO)
import qualified Data.Text.Lazy as TL

-- =============================================================
-- Entry point
-- =============================================================
main :: IO ()
main = do
  putStrLn "============================================="
  putStrLn "  ClimatePulse Haskell Backend"
  putStrLn "  Running on http://localhost:3000"
  putStrLn "  Endpoints:"
  putStrLn "    GET /climate/:country/:indicator"
  putStrLn "    GET /health"
  putStrLn "============================================="
  scotty 3000 app

-- =============================================================
-- Scotty application
-- =============================================================
app :: ScottyM ()
app = do

  -- ── CORS Middleware ──────────────────────────────────────
  -- Allows the frontend (running on a different port) to call this API.
  middleware $ cors $ const $ Just simpleCorsResourcePolicy
    { corsOrigins        = Nothing          -- Allow all origins
    , corsRequestHeaders = ["Content-Type"]
    , corsMethods        = [methodGet, methodOptions]
    }

  -- ── Health Check ─────────────────────────────────────────
  -- GET /health
  -- Returns a simple JSON "ok" response.
  get "/health" $ do
    json $ object
      [ "status"  .= ("ok" :: String)
      , "service" .= ("ClimatePulse API" :: String)
      ]

  -- ── Climate Data Endpoint ────────────────────────────────
  -- GET /climate/:country/:indicator
  --
  -- :country   = ISO 3166-1 alpha-2 code, e.g. "US", "IN", "DE"
  -- :indicator = one of: "temperature", "rainfall", "co2"
  --
  -- HOW IT WORKS:
  --   1. Scotty parses URL path parameters
  --   2. We pattern match on the indicator
  --   3. The appropriate ClimateAPI function is called
  --   4. The result is encoded as JSON and returned
  --
  -- Example request:  GET /climate/US/temperature
  -- Example response:
  --   {
  --     "country":   "US",
  --     "indicator": "temperature",
  --     "labels":    ["Jan", "Feb", ...],
  --     "values":    [12.3, 14.1, ...]
  --   }

  get "/climate/:country/:indicator" $ do
    country   <- pathParam "country"   :: ActionM TL.Text
    indicator <- pathParam "indicator" :: ActionM TL.Text

    liftIO $ putStrLn $ "[Request] /climate/" ++ TL.unpack country
                     ++ "/" ++ TL.unpack indicator

    result <- liftIO $ case indicator of
      "temperature" -> fetchTemperature (TL.unpack country)
      "rainfall"    -> fetchRainfall    (TL.unpack country)
      "co2"         -> fetchCO2         (TL.unpack country)
      _             -> return $ Left "Unknown indicator. Use: temperature, rainfall, co2"

    case result of
      Left errMsg ->
        -- Return a 400 error with a helpful message
        do status $ toEnum 400
           json $ object
             [ "error"     .= errMsg
             , "country"   .= (TL.unpack country)
             , "indicator" .= (TL.unpack indicator)
             ]

      Right (labels, values) ->
        -- Return the data as JSON
        json $ object
          [ "country"   .= (TL.unpack country)
          , "indicator" .= (TL.unpack indicator)
          , "labels"    .= labels
          , "values"    .= values
          ]

  -- ── 404 Fallback ─────────────────────────────────────────
  notFound $ do
    status $ toEnum 404
    json $ object
      [ "error" .= ("Route not found. Try: GET /climate/:country/:indicator" :: String) ]
