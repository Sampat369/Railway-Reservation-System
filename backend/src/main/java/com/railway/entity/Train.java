package com.railway.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;

@Entity
@Table(name = "train")
public class Train {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "train_id")
    private Long trainId;

    @Column(name = "train_name", nullable = false, length = 150)
    private String trainName;

    @Column(name = "train_type", nullable = false, length = 60)
    private String trainType;

    @Column(name = "total_coaches", nullable = false)
    private Integer totalCoaches;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "train_station",
        joinColumns = @JoinColumn(
            name = "train_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_train_station_train")
        ),
        inverseJoinColumns = @JoinColumn(
            name = "station_id",
            nullable = false,
            foreignKey = @ForeignKey(name = "fk_train_station_station")
        )
    )
    private Set<Station> stations = new LinkedHashSet<>();

    @OneToMany(mappedBy = "train", fetch = FetchType.LAZY)
    private List<Ticket> tickets = new ArrayList<>();

    public Train() {
    }

    public Long getTrainId() {
        return trainId;
    }

    public void setTrainId(Long trainId) {
        this.trainId = trainId;
    }

    public String getTrainName() {
        return trainName;
    }

    public void setTrainName(String trainName) {
        this.trainName = trainName;
    }

    public String getTrainType() {
        return trainType;
    }

    public void setTrainType(String trainType) {
        this.trainType = trainType;
    }

    public Integer getTotalCoaches() {
        return totalCoaches;
    }

    public void setTotalCoaches(Integer totalCoaches) {
        this.totalCoaches = totalCoaches;
    }

    public Set<Station> getStations() {
        return stations;
    }

    public void setStations(Set<Station> stations) {
        this.stations = stations;
    }

    public List<Ticket> getTickets() {
        return tickets;
    }

    public void setTickets(List<Ticket> tickets) {
        this.tickets = tickets;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Train other)) return false;
        return trainId != null && Objects.equals(trainId, other.trainId);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }
}
