pipeline {
    agent any

    environment {
        REGISTRY_USER = 'snowhound2005'
        WEB_IMAGE     = 'health-centre-app'
        PROXY_IMAGE   = 'health-reverse-proxy'
        APP_VERSION   = 'v1.0'
        BUILD_TAG     = "${APP_VERSION}.${env.BUILD_NUMBER}"
    }

    stages {
        stage('Initialize Variables') {
            steps {
                script {
                    env.SHORT_COMMIT = env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'latest'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo "Building images for version: ${BUILD_TAG}"

                // 1. Build Web Application Image
                sh "docker build -t ${REGISTRY_USER}/${WEB_IMAGE}:${BUILD_TAG} -t ${REGISTRY_USER}/${WEB_IMAGE}:${SHORT_COMMIT} ./web"
                sh "docker tag ${REGISTRY_USER}/${WEB_IMAGE}:${BUILD_TAG} ${REGISTRY_USER}/${WEB_IMAGE}:latest"

                // 2. Build Reverse Proxy Image
                sh "docker build -t ${REGISTRY_USER}/${PROXY_IMAGE}:${BUILD_TAG} -t ${REGISTRY_USER}/${PROXY_IMAGE}:${SHORT_COMMIT} ./nginx"
                sh "docker tag ${REGISTRY_USER}/${PROXY_IMAGE}:${BUILD_TAG} ${REGISTRY_USER}/${PROXY_IMAGE}:latest"
            }
        }

        stage('Push to Docker Hub') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'docker-hub-credentials-2', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'

                    // Push Web App Images
                    sh "docker push ${REGISTRY_USER}/${WEB_IMAGE}:${BUILD_TAG}"
                    sh "docker push ${REGISTRY_USER}/${WEB_IMAGE}:${SHORT_COMMIT}"
                    sh "docker push ${REGISTRY_USER}/${WEB_IMAGE}:latest"

                    // Push Reverse Proxy Images
                    sh "docker push ${REGISTRY_USER}/${PROXY_IMAGE}:${BUILD_TAG}"
                    sh "docker push ${REGISTRY_USER}/${PROXY_IMAGE}:${SHORT_COMMIT}"
                    sh "docker push ${REGISTRY_USER}/${PROXY_IMAGE}:latest"
                }
            }
        }

        stage('Deploy to Docker Swarm Cluster') {
            steps {
                echo "Deploying version ${BUILD_TAG} to Docker Swarm..."
                sh """
                    export REGISTRY_USER=${REGISTRY_USER}
                    export IMAGE_TAG=${BUILD_TAG}
                    docker stack deploy --compose-file docker-compose.yml health_centre --with-registry-auth
                """
            }
        }
    }

    post {
        always {
            sh 'docker logout'
        }
    }
}