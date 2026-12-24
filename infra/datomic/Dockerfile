FROM eclipse-temurin:21-jre
ARG VERSION=1.0.7745
RUN apt-get update && apt-get install -y --no-install-recommends curl unzip && rm -rf /var/lib/apt/lists/* \
 && curl -fsSL -o /tmp/d.zip https://datomic-pro-downloads.s3.amazonaws.com/${VERSION}/datomic-pro-${VERSION}.zip \
 && unzip -q /tmp/d.zip -d /opt && mv /opt/datomic-pro-${VERSION} /opt/datomic && rm /tmp/d.zip \
 && useradd --system --uid 10001 datomic && chown -R datomic /opt/datomic
COPY entrypoint.sh /entrypoint.sh
USER 10001
WORKDIR /opt/datomic
EXPOSE 4334
ENTRYPOINT ["sh", "/entrypoint.sh"]
