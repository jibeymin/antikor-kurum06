package com.antikor.kurum06.network

import com.antikor.kurum06.model.Kurum
import com.antikor.kurum06.model.KurumResponse
import retrofit2.http.GET
import retrofit2.http.Path
import retrofit2.http.Query

interface KurumApiService {

    @GET("api/kurumlar")
    suspend fun getKurumlar(
        @Query("q") query: String? = null,
        @Query("category") category: String? = null,
        @Query("district") district: String? = null,
        @Query("status") status: String? = null,
        @Query("hasCoordinates") hasCoordinates: Boolean? = null,
        @Query("compact") compact: Boolean = true
    ): KurumResponse

    @GET("api/kurumlar/{slug}")
    suspend fun getKurumDetail(
        @Path("slug") slug: String
    ): Kurum

    @GET("data/kurumlar.json")
    suspend fun getStaticKurumlar(): KurumResponse
}
