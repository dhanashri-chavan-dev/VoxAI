
# =========================================
# BUILD STAGE
# =========================================
FROM eclipse-temurin:24-jdk AS build

WORKDIR /app

COPY . .

RUN chmod +x mvnw && ./mvnw -DskipTests package

# =========================================
# RUNTIME STAGE
# =========================================
FROM eclipse-temurin:24-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

# =========================================
# START SPRING BOOT APPLICATION
# =========================================
ENTRYPOINT ["sh", "-c", "java -XX:MaxRAMPercentage=65 -jar app.jar --server.port=${PORT:-8080}"]
