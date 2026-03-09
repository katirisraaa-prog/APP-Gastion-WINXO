-- MySQL dump 10.13  Distrib 8.0.45, for Win64 (x86_64)
--
-- Host: 127.0.0.1    Database: winxo_tpe
-- ------------------------------------------------------
-- Server version	9.6.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
SET @MYSQLDUMP_TEMP_LOG_BIN = @@SESSION.SQL_LOG_BIN;
SET @@SESSION.SQL_LOG_BIN= 0;

--
-- GTID state at the beginning of the backup 
--

SET @@GLOBAL.GTID_PURGED=/*!80000 '+'*/ 'e4c74e80-1696-11f1-b6c9-50bbb5531ebd:1-1469';

--
-- Table structure for table `tpe_deliveries`
--

DROP TABLE IF EXISTS `tpe_deliveries`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tpe_deliveries` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `code_sap` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `superviseur` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type_tpe` enum('Android','Veriphone') COLLATE utf8mb4_unicode_ci NOT NULL,
  `livraison_confirmee` enum('Oui','Non') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `tpe_deliveries_token_unique` (`token`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tpe_deliveries`
--

LOCK TABLES `tpe_deliveries` WRITE;
/*!40000 ALTER TABLE `tpe_deliveries` DISABLE KEYS */;
INSERT INTO `tpe_deliveries` VALUES (5,'M201','Outassi','Veriphone','Oui','6aV05WFCJdc1wovDTlJS5XvMjbnUnGUgvBLDkKAWIxXuTxvM','2026-03-05 08:46:45','2026-03-05 08:47:29'),(6,'m201','Diouri','Veriphone','Oui','tDeeGKcoFNQ3SWEKPoUllbytxuKfW8yHMrUIP9GZ6UmwKzyK','2026-03-06 12:18:38','2026-03-06 12:19:12'),(7,'m202','ahmed','Veriphone','Oui','pdM1WxSJPXif2dce3HMQiodPWzgUHcQ8LEEEel8kgasK51pL','2026-03-06 12:28:17','2026-03-06 12:28:29'),(8,'M201','yassine','Veriphone','Oui','GzpICz7wNmlXpPBszgB4b1DGsb1X0LzPOt5U9mrBfv8gvuTR','2026-03-07 22:51:54','2026-03-07 22:52:15'),(9,'m201','rachid','Android','Non','uzriOu4m6qcigmX8cckXUON6YQAI9wyh1DqsJrm3u3t8a4b2','2026-03-08 17:52:13','2026-03-08 17:52:47');
/*!40000 ALTER TABLE `tpe_deliveries` ENABLE KEYS */;
UNLOCK TABLES;
SET @@SESSION.SQL_LOG_BIN = @MYSQLDUMP_TEMP_LOG_BIN;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-09 11:45:15
