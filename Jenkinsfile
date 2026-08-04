pipeline {
    agent any

    environment {
        REGISTRY_URL = 'docker.io/snowhound2005'
        IMAGE_NAME   = 'snowhound2005/health-centre:v1'
        PATH = "C:\\Program Files\\Git\\bin;C:\\Program Files\\Git\\usr\\bin;${env.PATH}"
        // Define explicit version tags
        APP_VERSION  = 'v1.0'                                  // Major/Minor version
        BUILD_TAG    = "${APP_VERSION}.${env.BUILD_NUMBER}"     // e.g., v1.0.42
        GIT_COMMIT   = "${GIT_COMMIT.take(7)}"                  // Short commit SHA
    }

    stages {
        stage('Test Shell') {
            steps {
                // Now 'sh' steps will resolve successfully on Windows
                sh 'docker --version'
            }
        }
        stage('Build Docker Images') {
            steps {
                echo "Building image tag: ${BUILD_TAG}"
                // Build with version tag AND git commit SHA
                sh "docker build -t ${REGISTRY_URL}/${IMAGE_NAME}:${BUILD_TAG} -t ${REGISTRY_URL}/${IMAGE_NAME}:${GIT_COMMIT} ./nginx"
                
                // Also tag as latest for convenience in local dev
                sh "docker tag ${REGISTRY_URL}/${IMAGE_NAME}:${BUILD_TAG} ${REGISTRY_URL}/${IMAGE_NAME}:latest"
            }
        }

        stage('Push to Registry') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials-2', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
                    
                    // Push versioned tags first, then latest
                    sh "docker push ${REGISTRY_URL}/${IMAGE_NAME}:${BUILD_TAG}"
                    sh "docker push ${REGISTRY_URL}/${IMAGE_NAME}:${GIT_COMMIT}"
                    sh "docker push ${REGISTRY_URL}/${IMAGE_NAME}:latest"
                }
            }
        }

        stage('Deploy to Docker Swarm Cluster') {
            steps {
                echo "Deploying version ${BUILD_TAG} to Docker Swarm..."
                // Pass the specific tag to docker stack deploy
                sh "IMAGE_TAG=${BUILD_TAG} docker stack deploy --compose-file docker-stack.yml health_centre --with-registry-auth"
            }
        }
    }
}