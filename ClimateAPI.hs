{-# LANGUAGE OverloadedStrings #-}
{-# LANGUAGE DeriveGeneric     #-}

-- =============================================================
-- ClimatePulse — ClimateAPI.hs
--
-- This module handles all communication with external
-- open climate data APIs:
--
--   • Temperature & Rainfall → Open-Meteo API (free, no key needed)
--     https://open-meteo.com
--
--   • CO₂ Emissions → World Bank Open Data API (free, no key)
--     https://api.worldbank.org/v2/country/{code}/indicator/EN.ATM.CO2E.PC
--
-- Each function returns:
--   Either String ([String], [Double])
--
--   Left  err    → error message string
--   Right (labels, values) → data ready for JSON response
-- =============================================================

module ClimateAPI
  ( fetchTemperature
  , fetchRainfall
  , fetchCO2
  ) where

import Network.HTTP.Simple
  ( httpBS, parseRequest, getResponseBody, getResponseStatusCode )
import Data.Aeson
  ( decode, Value(..), (.:), (.:?) )
import Data.Aeson.Types (parseMaybe)
import qualified Data.ByteString.Lazy as BL
import qualified Data.ByteString as BS
import Data.Maybe (fromMaybe, mapMaybe)
import Data.List (intercalate)
import GHC.Generics (Generic)
import Control.Exception (try, SomeException)

-- ─── Country → Coordinates Map ───────────────────────────
-- Open-Meteo uses lat/lon, not country codes.
-- This maps ISO codes to approximate geographic center points.
countryCoords :: String -> Maybe (Double, Double)
countryCoords code = case code of
  "US" -> Just (37.09,  -95.71)
  "CN" -> Just (35.86,  104.19)
  "IN" -> Just (20.59,   78.96)
  "DE" -> Just (51.17,   10.45)
  "BR" -> Just (-14.23, -51.93)
  "AU" -> Just (-25.27,  133.77)
  "GB" -> Just (55.38,   -3.44)
  "FR" -> Just (46.23,    2.21)
  "JP" -> Just (36.20,  138.25)
  "CA" -> Just (56.13,  -106.35)
  "ZA" -> Just (-30.56,  22.94)
  "NG" -> Just (9.08,    8.68)
  "RU" -> Just (61.52,  105.32)
  "MX" -> Just (23.63,  -102.55)
  "AR" -> Just (-38.42, -63.62)
  _    -> Nothing

-- ─── Month Labels ─────────────────────────────────────────
monthLabels :: [String]
monthLabels =
  [ "Jan", "Feb", "Mar", "Apr", "May", "Jun"
  , "Jul", "Aug", "Sep", "Oct", "Nov", "Dec" ]

-- =============================================================
-- TEMPERATURE — Open-Meteo Historical API
--
-- Fetches average monthly temperature (°C) for the past year.
-- API Docs: https://open-meteo.com/en/docs/historical-weather-api
--
-- Example URL:
--   https://archive-api.open-meteo.com/v1/archive
--     ?latitude=37.09&longitude=-95.71
--     &start_date=2023-01-01&end_date=2023-12-31
--     &monthly=temperature_2m_mean
-- =============================================================
fetchTemperature :: String -> IO (Either String ([String], [Double]))
fetchTemperature countryCode =
  case countryCoords countryCode of
    Nothing -> return $ Left $ "Unknown country code: " ++ countryCode

    Just (lat, lon) -> do
      let url = "https://archive-api.open-meteo.com/v1/archive"
             ++ "?latitude="    ++ show lat
             ++ "&longitude="   ++ show lon
             ++ "&start_date=2023-01-01"
             ++ "&end_date=2023-12-31"
             ++ "&monthly=temperature_2m_mean"
             ++ "&timezone=UTC"

      result <- safeHttpGet url
      case result of
        Left err -> return $ Left $ "HTTP error: " ++ err
        Right body -> do
          let parsed = decode (BL.fromStrict body) :: Maybe Value
          case parsed of
            Nothing -> return $ Left "Failed to parse JSON from Open-Meteo"
            Just val ->
              case parseMaybe extractMonthlyValues val of
                Nothing -> return $ Left "Could not find temperature_2m_mean in response"
                Just values ->
                  return $ Right (take (length values) monthLabels, values)

-- =============================================================
-- RAINFALL — Open-Meteo Historical API
--
-- Fetches total monthly precipitation (mm) for the past year.
-- Uses the same archive endpoint but different variable.
-- =============================================================
fetchRainfall :: String -> IO (Either String ([String], [Double]))
fetchRainfall countryCode =
  case countryCoords countryCode of
    Nothing -> return $ Left $ "Unknown country code: " ++ countryCode

    Just (lat, lon) -> do
      let url = "https://archive-api.open-meteo.com/v1/archive"
             ++ "?latitude="    ++ show lat
             ++ "&longitude="   ++ show lon
             ++ "&start_date=2023-01-01"
             ++ "&end_date=2023-12-31"
             ++ "&monthly=precipitation_sum"
             ++ "&timezone=UTC"

      result <- safeHttpGet url
      case result of
        Left err -> return $ Left $ "HTTP error: " ++ err
        Right body -> do
          let parsed = decode (BL.fromStrict body) :: Maybe Value
          case parsed of
            Nothing -> return $ Left "Failed to parse JSON from Open-Meteo"
            Just val ->
              case parseMaybe extractMonthlyPrecip val of
                Nothing -> return $ Left "Could not find precipitation_sum in response"
                Just values ->
                  return $ Right (take (length values) monthLabels, values)

-- =============================================================
-- CO₂ EMISSIONS — World Bank Open Data API
--
-- Fetches annual CO₂ emissions per capita (metric tonnes) for 10 years.
-- Indicator: EN.ATM.CO2E.PC
-- API Docs: https://datahelpdesk.worldbank.org/knowledgebase/articles/898581
--
-- Example URL:
--   https://api.worldbank.org/v2/country/US/indicator/EN.ATM.CO2E.PC
--     ?format=json&mrv=10&per_page=10
-- =============================================================
fetchCO2 :: String -> IO (Either String ([String], [Double]))
fetchCO2 countryCode = do
  let url = "https://api.worldbank.org/v2/country/"
         ++ countryCode
         ++ "/indicator/EN.ATM.CO2E.PC"
         ++ "?format=json&mrv=10&per_page=10"

  result <- safeHttpGet url
  case result of
    Left err -> return $ Left $ "HTTP error: " ++ err
    Right body -> do
      let parsed = decode (BL.fromStrict body) :: Maybe Value
      case parsed of
        Nothing -> return $ Left "Failed to parse JSON from World Bank"
        Just val ->
          case parseMaybe extractCO2Data val of
            Nothing -> return $ Left "Could not extract CO₂ data from World Bank response"
            Just pairs ->
              if null pairs
                then return $ Left "No CO₂ data available for this country"
                else
                  let sorted = reverse pairs  -- World Bank returns newest first
                      labels = map fst sorted
                      values = map snd sorted
                  in return $ Right (labels, values)

-- =============================================================
-- JSON PARSERS
-- These functions extract data from the API JSON responses.
-- =============================================================

-- Parses temperature_2m_mean from Open-Meteo response
-- Response shape: { "monthly": { "temperature_2m_mean": [12.1, 14.5, ...] } }
extractMonthlyValues :: Value -> Data.Aeson.Types.Parser [Double]
extractMonthlyValues (Object o) = do
  monthly <- o .: "monthly"
  temps   <- monthly .: "temperature_2m_mean"
  return $ mapMaybe toDouble temps
  where
    toDouble (Number n) = Just (realToFrac n)
    toDouble _          = Nothing
extractMonthlyValues _ = fail "Expected object"

-- Parses precipitation_sum from Open-Meteo response
extractMonthlyPrecip :: Value -> Data.Aeson.Types.Parser [Double]
extractMonthlyPrecip (Object o) = do
  monthly <- o .: "monthly"
  precip  <- monthly .: "precipitation_sum"
  return $ mapMaybe toDouble precip
  where
    toDouble (Number n) = Just (realToFrac n)
    toDouble _          = Nothing
extractMonthlyPrecip _ = fail "Expected object"

-- Parses CO₂ data from World Bank response
-- Response shape: [ metadata, [ { "date": "2020", "value": 15.3 }, ... ] ]
extractCO2Data :: Value -> Data.Aeson.Types.Parser [(String, Double)]
extractCO2Data (Array arr) = do
  case arr of
    [_, Array records] ->
      return $ mapMaybe parseRecord (foldr (:) [] records)
    _ -> fail "Unexpected World Bank response structure"
  where
    parseRecord (Object o) =
      case ( parseMaybe (.: "date")  (Object o)
           , parseMaybe (.: "value") (Object o) ) of
        (Just (String d), Just (Number v)) ->
          Just (show d, realToFrac v)
        _ -> Nothing
    parseRecord _ = Nothing
extractCO2Data _ = fail "Expected array from World Bank"

-- =============================================================
-- HTTP HELPER
-- Safely performs an HTTP GET request, catching all exceptions.
-- =============================================================
safeHttpGet :: String -> IO (Either String BS.ByteString)
safeHttpGet url = do
  result <- try $ do
    req      <- parseRequest url
    response <- httpBS req
    let status = getResponseStatusCode response
    if status == 200
      then return $ Right (getResponseBody response)
      else return $ Left $ "HTTP status " ++ show status
  case result of
    Left  (ex :: SomeException) -> return $ Left (show ex)
    Right r                     -> return r
