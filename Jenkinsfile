pipeline {
    agent any

    environment {
        REGISTRY_USER = 'snowhound2005'
        IMAGE_NAME    = 'health-centre'
        
        // 2. Define clean version tags (No extra colons)
        APP_VERSION   = 'v1.0'
        BUILD_TAG     = "${APP_VERSION}.${env.BUILD_NUMBER}" // Produces: v1.0.9
        GIT_COMMIT    = "${GIT_COMMIT.take(7)}"                 // Short commit SHA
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
                sh "docker build -t ${REGISTRY_USER}/${IMAGE_NAME}:${BUILD_TAG} -t ${REGISTRY_USER}/${IMAGE_NAME}:${GIT_COMMIT} ./nginx"
                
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