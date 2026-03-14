FROM maven:3.8.5-openjdk-17-slim AS build
WORKDIR /app

# Copy Maven files
COPY pom.xml .
# Download dependencies
RUN mvn dependency:go-offline -B

# Copy source code and package application
COPY src ./src
RUN mvn clean package -DskipTests

# Stage 2: Create the runtime image
FROM openjdk:17-jdk-slim
WORKDIR /app

# Copy the generated JAR file from the builder stage
COPY --from=build /app/target/lab-asset-manager-1.0.0.jar app.jar

# Expose backend port
EXPOSE 8080

# Environment variables (overridden by docker-compose)
ENV SPRING_DATASOURCE_URL=jdbc:mysql://mysql:3306/lab_asset_db
ENV SPRING_DATASOURCE_USERNAME=root
ENV SPRING_DATASOURCE_PASSWORD=yourpassword
ENV JWT_SECRET=your-super-secret-key-at-least-32-chars

CMD ["java", "-jar", "app.jar"]
