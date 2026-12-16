package com.railway.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Entity
@Table(
    name = "station",
    uniqueConstraints = @UniqueConstraint(name = "uk_station_name_city", columnNames = {"station_name", "city"})
)
public class Station {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "station_id")
    private Long stationId;

    @Column(name = "station_location", nullable = false, length = 200)
    private String stationLocation;

    @Column(name = "station_name", nullable = false, length = 150)
    private String stationName;

    @Column(name = "city", nullable = false, length = 100)
    private String city;

    @Column(name = "state", nullable = false, length = 100)
    private String state;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(
        name = "station_facility",
        joinColumns = @JoinColumn(
            name = "station_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_station_facility_station")
        )
    )
    @Column(name = "facility_name", nullable = false, length = 100)
    private Set<String> facilities = new LinkedHashSet<>();

    @ManyToMany(mappedBy = "stations", fetch = FetchType.LAZY)
    private Set<Train> trains = new LinkedHashSet<>();

    @OneToMany(mappedBy = "station", fetch = FetchType.LAZY)
    private List<PlatformAllocation> platformAllocations = new ArrayList<>();

    public Station() {
    }

    public Long getStationId() {
        return stationId;
    }

    public void setStationId(Long stationId) {
        this.stationId = stationId;
    }

    public String getStationLocation() {
        return stationLocation;
    }

    public void setStationLocation(String stationLocation) {
        this.stationLocation = stationLocation;
    }

    public String getStationName() {
        return stationName;
    }

    public void setStationName(String stationName) {
        this.stationName = stationName;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getState() {
        return state;
    }

    public void setState(String state) {
        this.state = state;
    }

    public Set<String> getFacilities() {
        return facilities;
    }

    public void setFacilities(Set<String> facilities) {
        this.facilities = facilities;
    }

    public Set<Train> getTrains() {
        return trains;
    }

    public void setTrains(Set<Train> trains) {
        this.trains = trains;
    }

    public List<PlatformAllocation> getPlatformAllocations() {
        return platformAllocations;
    }

    public void setPlatformAllocations(List<PlatformAllocation> platformAllocations) {
        this.platformAllocations = platformAllocations;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Station other)) return false;
        return stationId != null && Objects.equals(stationId, other.stationId);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
